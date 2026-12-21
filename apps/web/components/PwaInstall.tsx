'use client';

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    __mfInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function PwaInstall() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsStandalone(standalone);

    const ios = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    setIsIos(ios);
    setDeferred(window.__mfInstallPrompt ?? null);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      window.__mfInstallPrompt = promptEvent;
      setDeferred(promptEvent);
      setShowHelp(false);
    };
    const onAvailable = () => {
      if (window.__mfInstallPrompt) {
        setDeferred(window.__mfInstallPrompt);
        setShowHelp(false);
      }
    };
    const onInstalled = () => {
      window.__mfInstallPrompt = null;
      window.localStorage.setItem('mf_install_prompt_installed', '1');
      setDeferred(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('mf-install-available', onAvailable);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('mf-install-available', onAvailable);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isStandalone) return null;

  async function install() {
    const event = deferred ?? window.__mfInstallPrompt ?? null;
    if (event) {
      try {
        await event.prompt();
        const choice = await event.userChoice;
        window.__mfInstallPrompt = null;
        setDeferred(null);
        if (choice.outcome === 'accepted') {
          window.localStorage.setItem('mf_install_prompt_installed', '1');
          window.localStorage.removeItem('mf_install_snooze_until');
        }
      } catch {
        setShowHelp(true);
      }
      return;
    }

    if (isIos) {
      window.alert(
        'Sur iPhone / iPad : ouvrez le menu Partager de Safari, puis choisissez « Sur l’écran d’accueil ».',
      );
      return;
    }

    setShowHelp(true);
  }

  return (
    <div className="pwa-install-wrap">
      <button className="pwa-install" type="button" onClick={() => void install()}>
        <span className="pwa-install__plus" aria-hidden="true">
          ↓
        </span>
        Installer l’application
      </button>
      {showHelp && (
        <p className="pwa-install__help">
          Ouvrez le menu du navigateur (⋮) puis touchez « Installer l’application » ou « Ajouter à
          l’écran d’accueil ».
        </p>
      )}
    </div>
  );
}
