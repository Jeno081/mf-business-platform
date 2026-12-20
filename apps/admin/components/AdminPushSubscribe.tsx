'use client';

import { useEffect, useRef, useState } from 'react';
import { API_URL } from '@/lib/api';
import { useAuth } from './AuthProvider';
import {
  adminFirebaseConfig,
  adminFirebaseVapidKey,
  adminFirebaseConfigured,
} from '@/lib/firebase-config';

type Status = 'idle' | 'loading' | 'enabled' | 'denied' | 'error' | 'ios-install';

function friendlyError(err: unknown): string {
  const message = err instanceof Error ? err.message : 'Activation impossible.';
  if (/API key not valid|API_KEY_INVALID|INVALID_ARGUMENT/i.test(message)) {
    return 'Clé API Firebase invalide pour le projet admin. Recopiez la clé Web actuelle depuis Firebase Console, puis redéployez le projet admin Vercel.';
  }
  if (/Notification/i.test(message)) {
    return 'Ouvrez MF Admin depuis l’icône installée sur l’écran d’accueil, puis réessayez.';
  }
  return message;
}

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isStandalone(): boolean {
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

export function AdminPushSubscribe() {
  const { token } = useAuth();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);
  const bound = useRef(false);
  const supported = mounted && typeof window !== 'undefined' && 'Notification' in window;

  async function subscribe(): Promise<void> {
    if (!token) throw new Error('Session admin requise.');
    if (typeof Notification === 'undefined') {
      throw new Error('Les notifications nécessitent l’application installée sur l’écran d’accueil.');
    }

    const registration = await withTimeout(
      navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      }),
      15000,
      'Le service worker met trop de temps à répondre.',
    );
    registration.update().catch(() => {});
    await withTimeout(
      navigator.serviceWorker.ready,
      15000,
      'Le service worker admin n’est pas prêt.',
    );

    const { getApps, initializeApp } = await import('firebase/app');
    const { getMessaging, getToken, onMessage } = await import('firebase/messaging');
    const app =
      getApps().find((item) => item.name === 'mf-admin-push') ??
      initializeApp(adminFirebaseConfig, 'mf-admin-push');
    const messaging = getMessaging(app);
    const fcmToken = await withTimeout(
      getToken(messaging, {
        vapidKey: adminFirebaseVapidKey,
        serviceWorkerRegistration: registration,
      }),
      25000,
      'Firebase met trop de temps à générer le jeton admin.',
    );
    if (!fcmToken) throw new Error('Firebase n’a pas retourné de token.');

    const response = await fetch(`${API_URL}/api/v1/admin/push/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ token: fcmToken, platform: 'admin' }),
    });
    if (!response.ok) throw new Error('Impossible d’enregistrer ce téléphone comme admin.');

    if (!bound.current) {
      onMessage(messaging, (message) => {
        if (message.notification && Notification.permission === 'granted') {
          const data = (message.data ?? {}) as { url?: string };
          new Notification(message.notification.title ?? 'MF Business Admin', {
            body: message.notification.body ?? '',
            icon: '/icons/icon-192.png',
            data: { url: data.url ?? '/' },
          }).onclick = () => window.open(data.url ?? '/', '_blank');
        }
      });
      bound.current = true;
    }

    window.localStorage.setItem('mf_admin_push_enabled', '1');
    setStatus('enabled');
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !adminFirebaseConfigured || !supported) return;
    if (Notification.permission === 'denied') {
      setStatus('denied');
      return;
    }
    if (
      Notification.permission === 'granted' &&
      window.localStorage.getItem('mf_admin_push_enabled') === '1'
    ) {
      setStatus('loading');
      void subscribe().catch((err: unknown) => {
        setError(friendlyError(err));
        setStatus('error');
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  if (!mounted) return null;

  if (!adminFirebaseConfigured) {
    return (
      <p className="admin-muted">
        Ajoutez les 7 variables Firebase au projet admin Vercel, puis redéployez.
      </p>
    );
  }

  if (!supported) {
    return (
      <div className="admin-push-alerts">
        <p className="admin-muted">
          Les notifications admin nécessitent l’application installée. Sur iPhone :
          Partager → Sur l’écran d’accueil, puis ouvrez l’icône MF Admin.
        </p>
      </div>
    );
  }

  async function enable(): Promise<void> {
    if (!supported) {
      setStatus('ios-install');
      return;
    }
    if (isIos() && !isStandalone()) {
      setStatus('ios-install');
      return;
    }

    setStatus('loading');
    setError('');
    try {
      const permission =
        Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus('denied');
        return;
      }
      await subscribe();
    } catch (err) {
      setError(friendlyError(err));
      setStatus('error');
    }
  }

  return (
    <div className="admin-push-alerts">
      <div>
        <strong>Alertes sur ce téléphone</strong>
        <p className="admin-muted">
          Nouveaux messages chat et nouvelles commandes, même admin fermé.
        </p>
      </div>
      <button
        className={`admin-btn ${status === 'enabled' ? 'admin-btn--ghost' : 'admin-btn--dark'}`}
        type="button"
        onClick={() => void enable()}
        disabled={status === 'loading' || status === 'enabled'}
      >
        {status === 'loading'
          ? 'Vérification…'
          : status === 'enabled'
            ? 'Alertes activées'
            : status === 'error'
              ? 'Réactiver'
              : 'Activer les alertes'}
      </button>
      {status === 'enabled' && (
        <button className="admin-link-button" type="button" onClick={() => void enable()}>
          Rafraîchir l’abonnement
        </button>
      )}
      {status === 'ios-install' && (
        <p className="admin-muted">
          Sur iPhone : installez MF Admin depuis Safari (Partager → Sur l’écran d’accueil),
          ouvrez l’icône installée, puis activez les alertes ici.
        </p>
      )}
      {status === 'denied' && (
        <p className="admin-alert admin-alert--danger">Notifications bloquées dans le navigateur.</p>
      )}
      {error && <p className="admin-alert admin-alert--danger">{error}</p>}
    </div>
  );
}
