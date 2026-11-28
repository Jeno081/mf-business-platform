'use client';

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function AdminPwaInstall() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setInstalled(standalone);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) {
    return <p className="admin-muted">Application admin installée sur cet appareil.</p>;
  }

  const ios = /iphone|ipad|ipod/i.test(
    typeof navigator === 'undefined' ? '' : navigator.userAgent,
  );

  return (
    <div className="admin-install">
      {promptEvent ? (
        <button
          className="admin-btn admin-btn--dark"
          type="button"
          onClick={() => {
            void promptEvent.prompt();
            setPromptEvent(null);
          }}
        >
          Installer MF Admin
        </button>
      ) : (
        <p className="admin-muted">
          {ios
            ? 'Sur iPhone : bouton Partager → Sur l’écran d’accueil.'
            : 'Menu du navigateur → Installer l’application / Ajouter à l’écran d’accueil.'}
        </p>
      )}
    </div>
  );
}
