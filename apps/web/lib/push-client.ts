'use client';

import { API_URL } from './api';
import { firebaseConfig, firebaseVapidKey, isFirebaseConfigured } from './firebase-config';
import { getVisitorToken } from './activity';

export type PushActivationResult =
  | { status: 'enabled' }
  | { status: 'denied' | 'ios-install' | 'unavailable' }
  | { status: 'error'; error: string };


function platformName(): string {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
}

export function isStandalonePwa(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

function withTimeout<T>(promise: Promise<T>, milliseconds: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), milliseconds);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function prepareServiceWorker(): Promise<{
  registration: ServiceWorkerRegistration;
  hadLegacy: boolean;
}> {
  // Nettoyer l'ancien worker Firebase root qui entrait en conflit avec le SW PWA.
  let hadLegacy = false;
  const registrations = await navigator.serviceWorker.getRegistrations();
  for (const registration of registrations) {
    const script =
      registration.active?.scriptURL ??
      registration.waiting?.scriptURL ??
      registration.installing?.scriptURL;
    const rootScope = new URL(registration.scope).pathname === '/';
    if (script?.endsWith('/firebase-messaging-sw.js') && rootScope) {
      hadLegacy = true;
      await registration.unregister();
    }
  }

  const registration = await withTimeout(
    navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none',
    }),
    15000,
    'Le service worker met trop de temps à répondre. Réessayez dans un instant.',
  );
  registration.update().catch(() => {});
  await withTimeout(
    navigator.serviceWorker.ready,
    15000,
    'Le service worker n’est pas encore prêt. Réessayez dans un instant.',
  );
  return { registration, hadLegacy };
}

let directForegroundBound = false;
let activeSync: Promise<void> | null = null;

async function performSync(forceTokenRefresh = false): Promise<void> {
  if (!isFirebaseConfigured || typeof window === 'undefined' || !('Notification' in window)) {
    throw new Error('Les notifications ne sont pas configurées sur cet appareil.');
  }
  if (Notification.permission !== 'granted') {
    throw new Error('Autorisez d’abord les notifications dans le navigateur.');
  }

  const { registration, hadLegacy } = await prepareServiceWorker();
  const { getApps, initializeApp } = await import('firebase/app');
  const { getMessaging, getToken, deleteToken, onMessage } = await import('firebase/messaging');
  const app =
    getApps().find((item) => item.name === 'mf-push') ??
    initializeApp(firebaseConfig, 'mf-push');
  const messaging = getMessaging(app);
  const workerVersion = window.localStorage.getItem('mf_push_worker_version');
  if (forceTokenRefresh || hadLegacy || workerVersion !== 'unified-v1') {
    try {
      await deleteToken(messaging);
    } catch {
      // Aucun ancien token à supprimer.
    }
  }

  const token = await withTimeout(
    getToken(messaging, {
      vapidKey: firebaseVapidKey,
      serviceWorkerRegistration: registration,
    }),
    25000,
    'Firebase met trop de temps à générer le jeton de notification.',
  );
  if (!token) throw new Error('Firebase n’a pas retourné de token.');

  const guestToken = window.localStorage.getItem('mf_chat_guest_token') ?? undefined;
  const phone = window.localStorage.getItem('mf_customer_phone') ?? undefined;
  const response = await withTimeout(
    fetch(`${API_URL}/api/v1/push/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        platform: platformName(),
        guestToken,
        phone,
        visitorToken: getVisitorToken(),
      }),
    }),
    15000,
    'L’enregistrement de l’abonnement met trop de temps.',
  );
  const payload = (await response.json().catch(() => null)) as
    | { data?: { id?: string }; error?: { message?: string } }
    | null;
  if (!response.ok || !payload?.data?.id) {
    throw new Error(payload?.error?.message ?? 'Abonnement impossible.');
  }

  const previousToken = window.localStorage.getItem('mf_push_token');
  if (previousToken && previousToken !== token) {
    void fetch(`${API_URL}/api/v1/push/unsubscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: previousToken }),
    }).catch(() => {});
  }
  window.localStorage.setItem('mf_push_token', token);
  window.localStorage.setItem('mf_push_worker_version', 'unified-v1');
  window.localStorage.setItem('mf_push_enabled', '1');

  if (!directForegroundBound) {
    onMessage(messaging, (message) => {
      const notification = message.notification;
      if (notification && Notification.permission === 'granted') {
        const data = message.data as { url?: string } | undefined;
        new Notification(notification.title ?? 'MF Business', {
          body: notification.body ?? '',
          icon: '/icons/icon-192.png',
          data: { url: data?.url ?? '/' },
        }).onclick = () => {
          window.open(data?.url ?? '/', '_blank');
        };
      }
    });
    directForegroundBound = true;
  }

  window.dispatchEvent(new CustomEvent('mf-push-changed', { detail: { enabled: true } }));
}

export function syncPushSubscription(forceTokenRefresh = false): Promise<void> {
  if (activeSync && !forceTokenRefresh) return activeSync;
  activeSync = performSync(forceTokenRefresh).finally(() => {
    activeSync = null;
  });
  return activeSync;
}

export async function activatePushFromGesture(): Promise<PushActivationResult> {
  if (!isFirebaseConfigured || typeof window === 'undefined' || !('Notification' in window)) {
    return { status: 'unavailable' };
  }

  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !isStandalonePwa()) {
    return { status: 'ios-install' };
  }

  let permission: NotificationPermission;
  try {
    permission =
      Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
  } catch (err) {
    return {
      status: 'error',
      error: err instanceof Error ? err.message : 'Permission de notification impossible.',
    };
  }
  if (permission !== 'granted') return { status: 'denied' };

  try {
    await syncPushSubscription(true);
    return { status: 'enabled' };
  } catch (err) {
    return {
      status: 'error',
      error: err instanceof Error ? err.message : 'Notifications indisponibles.',
    };
  }
}
