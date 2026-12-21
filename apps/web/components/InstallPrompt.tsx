'use client';

import { useEffect, useState } from 'react';
import { CloseIcon, DownloadIcon } from './Icons';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type Mode = 'direct' | 'ios' | 'fallback' | 'inapp';

declare global {
  interface Window {
    __mfInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

const SNOOZE_KEY = 'mf_install_snooze_until';
const INSTALLED_KEY = 'mf_install_prompt_installed';
const SNOOZE_MS = 24 * 60 * 60 * 1000;

function standaloneMode(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

function installMode(deferred: BeforeInstallPromptEvent | null): Mode {
  if (/FBAN|FBAV|Instagram|Line|WhatsApp/i.test(navigator.userAgent)) return 'inapp';
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return 'ios';
  return deferred ? 'direct' : 'fallback';
}

export function InstallPrompt() {
  const [open, setOpen] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [mode, setMode] = useState<Mode>('fallback');
  const [installing, setInstalling] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (standaloneMode()) return;

    const storedSnooze = Number(window.localStorage.getItem(SNOOZE_KEY) ?? 0);
    if (storedSnooze > Date.now()) return;
    const path = window.location.pathname;
    if (path.startsWith('/checkout') || path.startsWith('/panier')) return;
    const previouslyInstalled = window.localStorage.getItem(INSTALLED_KEY) === '1';

    let current = window.__mfInstallPrompt ?? null;
    const sync = (event: BeforeInstallPromptEvent | null) => {
      current = event;
      setDeferred(event);
      setMode(installMode(event));
      if (event) {
        // Chrome n'émet beforeinstallprompt que si l'application n'est pas installée.
        // On ignore donc une éventuelle ancienne clé d'un précédent essai.
        window.localStorage.removeItem(INSTALLED_KEY);
        setShowHelp(false);
      }
    };
    sync(current);
    if (current) setOpen(true);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      window.__mfInstallPrompt = promptEvent;
      sync(promptEvent);
      if (Number(window.localStorage.getItem(SNOOZE_KEY) ?? 0) <= Date.now()) setOpen(true);
    };
    const onAvailable = () => {
      if (window.__mfInstallPrompt) sync(window.__mfInstallPrompt);
    };
    const onInstalled = () => {
      window.localStorage.setItem(INSTALLED_KEY, '1');
      window.localStorage.removeItem(SNOOZE_KEY);
      window.__mfInstallPrompt = null;
      setOpen(false);
      setInstalling(false);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('mf-install-available', onAvailable);

    const timer = window.setTimeout(() => {
      if (standaloneMode() || previouslyInstalled) return;
      setOpen(true);
    }, 900);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('mf-install-available', onAvailable);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('install-prompt-open');
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('install-prompt-open');
      window.removeEventListener('keydown', onKey);
    };
  });

  function dismiss() {
    window.localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    setOpen(false);
  }

  async function install() {
    const event = deferred ?? window.__mfInstallPrompt ?? null;
    if (!event) {
      setShowHelp(true);
      setMode(installMode(null));
      return;
    }

    setInstalling(true);
    try {
      await event.prompt();
      const choice = await event.userChoice;
      window.__mfInstallPrompt = null;
      setDeferred(null);
      if (choice.outcome === 'accepted') {
        window.localStorage.setItem(INSTALLED_KEY, '1');
        window.localStorage.removeItem(SNOOZE_KEY);
        setOpen(false);
      } else {
        dismiss();
      }
    } catch {
      setShowHelp(true);
    } finally {
      setInstalling(false);
    }
  }

  function showIosHelp() {
    setShowHelp(true);
    setMode(installMode(null));
  }

  if (!open) return null;

  return (
    <div className="install-prompt-overlay" onClick={dismiss}>
      <section
        className="install-prompt"
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-prompt-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="install-prompt__close" type="button" onClick={dismiss} aria-label="Fermer">
          <CloseIcon />
        </button>

        <div className="install-prompt__brand">
          <img src="/icons/icon-192.png" alt="" width={56} height={56} />
          <div>
            <p className="eyebrow">Maison Forlife</p>
            <span>Boutique officielle</span>
          </div>
        </div>

        <h2 id="install-prompt-title">
          Votre boutique, <em>dans votre poche.</em>
        </h2>
        <p className="install-prompt__lead">
          Installez MF Business sur votre téléphone pour un accès plus rapide, plein écran, et sans
          passer par le navigateur.
        </p>

        <ul className="install-prompt__benefits">
          <li>Un tap pour ouvrir la boutique depuis l’écran d’accueil</li>
          <li>Les notifications de vos commandes</li>
          <li>Une expérience d’application, plein écran</li>
        </ul>

        {showHelp && (
          <div className="install-prompt__help">
            {mode === 'ios' ? (
              <>
                <strong>Sur iPhone / iPad</strong>
                <ol>
                  <li>Ouvrez le menu <b>Partager</b> de Safari.</li>
                  <li>Choisissez <b>Sur l’écran d’accueil</b>.</li>
                  <li>Touchez <b>Ajouter</b> : l’icône MF Business apparaît.</li>
                </ol>
              </>
            ) : mode === 'inapp' ? (
              <>
                <strong>Ouvrez ce lien dans votre navigateur</strong>
                <p>
                  Dans WhatsApp / Instagram, touchez le menu <b>⋯</b> puis <b>Ouvrir dans le
                  navigateur</b>, ensuite installez l’application.
                </p>
              </>
            ) : (
              <>
                <strong>Depuis Chrome / Android</strong>
                <p>
                  Ouvrez le menu <b>⋮</b> du navigateur puis touchez <b>Installer l’application</b>{' '}
                  (ou <b>Ajouter à l’écran d’accueil</b>). Si l’option n’apparaît pas, ouvrez le site
                  dans Chrome.
                </p>
              </>
            )}
          </div>
        )}

        {mode === 'ios' && !showHelp && (
          <p className="install-prompt__ios-note">
            Sur iPhone, l’ajout se fait en deux gestes depuis le menu Partager.
          </p>
        )}

        <div className="install-prompt__actions">
          <button
            className="btn btn--dark"
            type="button"
            onClick={() => {
              if (showHelp) {
                dismiss();
                return;
              }
              if (mode === 'ios') showIosHelp();
              else void install();
            }}
            disabled={installing}
          >
            <DownloadIcon />{' '}
            {installing ? 'Installation…' : showHelp ? 'J’ai compris' : 'Installer l’application'}
          </button>
          <button className="btn btn--outline" type="button" onClick={dismiss}>
            Plus tard
          </button>
        </div>

        <p className="install-prompt__legal">
          L’application utilise le même compte invité que le site. Aucune donnée n’est perdue.
        </p>
      </section>
    </div>
  );
}
