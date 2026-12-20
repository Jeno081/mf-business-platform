'use client';

import { useEffect, useState } from 'react';
import { isFirebaseConfigured } from '@/lib/firebase-config';
import { isStandalonePwa, syncPushSubscription } from '@/lib/push-client';

type Status = 'idle' | 'loading' | 'enabled' | 'denied' | 'error' | 'ios-install';

export function PushSubscribe() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || typeof window === 'undefined' || !('Notification' in window)) {
      return;
    }

    const refreshFromEnvironment = () => {
      if (Notification.permission === 'denied') {
        setStatus('denied');
        return;
      }
      if (
        Notification.permission === 'granted' &&
        window.localStorage.getItem('mf_push_enabled') === '1'
      ) {
        setError('');
        setStatus('enabled');
        return;
      }
      setStatus('idle');
    };

    refreshFromEnvironment();

    if (Notification.permission === 'granted') {
      setStatus('loading');
      void syncPushSubscription()
        .then(() => setStatus('enabled'))
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : 'Abonnement à rafraîchir.');
          setStatus('error');
        });
    }

    const onChanged = () => refreshFromEnvironment();
    window.addEventListener('mf-push-changed', onChanged);
    return () => window.removeEventListener('mf-push-changed', onChanged);
  }, []);

  if (!isFirebaseConfigured) return null;
  if (typeof window === 'undefined' || !('Notification' in window)) return null;

  async function enable(forceTokenRefresh = false) {
    if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !isStandalonePwa()) {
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

      await syncPushSubscription(forceTokenRefresh);
      setStatus('enabled');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Notifications indisponibles.');
      setStatus('error');
    }
  }

  return (
    <div className="push-subscribe">
      <button
        className={status === 'enabled' ? 'push-subscribe__btn is-enabled' : 'push-subscribe__btn'}
        type="button"
        onClick={() => void enable()}
        disabled={status === 'loading' || status === 'enabled'}
      >
        <span className="push-subscribe__bell" aria-hidden="true">
          {status === 'enabled' ? '✓' : '♢'}
        </span>
        {status === 'loading'
          ? 'Vérification…'
          : status === 'enabled'
            ? 'Notifications activées'
            : status === 'error'
              ? 'Réactiver les notifications'
              : 'Activer les notifications'}
      </button>
      {status === 'enabled' && (
        <button
          className="push-subscribe__refresh"
          type="button"
          onClick={() => void enable(true)}
        >
          Rafraîchir l’abonnement
        </button>
      )}
      {status === 'denied' && (
        <p>Notifications bloquées. Autorisez-les dans les réglages du navigateur.</p>
      )}
      {status === 'ios-install' && (
        <p>Sur iPhone : installez d’abord MF Business sur l’écran d’accueil, puis activez les notifications.</p>
      )}
      {error && <p>{error}</p>}
    </div>
  );
}
