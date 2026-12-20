'use client';

import { useEffect, useState } from 'react';
import { isFirebaseConfigured } from '@/lib/firebase-config';
import { activatePushFromGesture } from '@/lib/push-client';
import { BellIcon, CloseIcon } from './Icons';

const SEEN_KEY = 'mf_notification_prompt_seen';

function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

export function NotificationPrompt() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || typeof window === 'undefined' || !('Notification' in window)) {
      return;
    }
    if (!isInstalled()) return;
    if (Notification.permission !== 'default') return;
    if (window.localStorage.getItem(SEEN_KEY) === '1') return;

    const timer = window.setTimeout(() => setOpen(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('notification-prompt-open');
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('notification-prompt-open');
      window.removeEventListener('keydown', onKey);
    };
  });

  function dismiss() {
    window.localStorage.setItem(SEEN_KEY, '1');
    setOpen(false);
  }

  async function activate() {
    setBusy(true);
    setError('');
    try {
      const result = await activatePushFromGesture();
      if (result.status === 'enabled') {
        window.localStorage.setItem(SEEN_KEY, '1');
        setOpen(false);
        return;
      }
      if (result.status === 'denied') {
        window.localStorage.setItem(SEEN_KEY, '1');
        setError('Les notifications sont bloquées. Vous pourrez les activer plus tard dans le menu Plus.');
      } else if (result.status === 'ios-install') {
        setError('Installez d’abord l’application sur l’écran d’accueil pour recevoir les notifications.');
      } else if (result.status === 'error') {
        setError(result.error);
      } else {
        setError('Les notifications ne sont pas disponibles sur cet appareil.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Notifications indisponibles.');
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  return (
    <div className="notif-prompt-overlay" onClick={dismiss}>
      <section
        className="notif-prompt"
        role="dialog"
        aria-modal="true"
        aria-labelledby="notif-prompt-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="notif-prompt__close" type="button" onClick={dismiss} aria-label="Fermer">
          <CloseIcon />
        </button>

        <span className="notif-prompt__icon" aria-hidden="true">
          <BellIcon />
        </span>
        <p className="eyebrow">Maison Forlife</p>
        <h2 id="notif-prompt-title">
          Restez dans le <em>rythme.</em>
        </h2>
        <p className="notif-prompt__lead">
          Soyez prévenu à temps : nouveaux arrivages, offres privées et avancement de vos commandes.
        </p>

        <ul className="notif-prompt__list">
          <li>Le statut de vos commandes, en direct</li>
          <li>Les nouveautés avant tout le monde</li>
          <li>Les offres de la maison</li>
        </ul>

        {error && <p className="notif-prompt__error">{error}</p>}

        <div className="notif-prompt__actions">
          <button
            className="btn btn--dark"
            type="button"
            onClick={() => void activate()}
            disabled={busy}
          >
            <BellIcon /> {busy ? 'Activation…' : 'Activer les notifications'}
          </button>
          <button className="btn btn--outline" type="button" onClick={dismiss} disabled={busy}>
            Plus tard
          </button>
        </div>

        <p className="notif-prompt__legal">
          Vous pouvez changer d’avis à tout moment depuis le menu Plus.
        </p>
      </section>
    </div>
  );
}
