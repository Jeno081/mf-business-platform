# Installation de l’application & QR code client

## QR code

- URL encodée : `https://mf-business-platform.vercel.app/`
- Fichiers :
  - `apps/web/public/qr/mf-business-app-qr.png` (1200 × 1200, correction H)
  - `apps/web/public/qr/mf-business-app-qr.svg`
- Copie admin : `apps/admin/public/qr/`
- Page back-office : **QR Code** dans la navigation admin (`/qr`), avec
  téléchargement PNG/SVG, copie du lien, ouverture et impression.

## Popup d’installation

Composant : `apps/web/components/InstallPrompt.tsx`

- S’affiche sur le site public si l’application n’est pas ouverte en mode
  standalone.
- Un script dans le `<head>` capture `beforeinstallprompt` avant l’hydratation,
  stocke l’événement et prévient le composant.
- Android / Chrome : le bouton **Installer l’application** appelle
  directement `event.prompt()`.
- iOS / Safari : affiche les étapes **Partager → Sur l’écran d’accueil →
  Ajouter** (Apple interdit le déclenchement automatique).
- In-app browser (WhatsApp, Instagram) : demande d’ouvrir le lien dans
  Safari/Chrome.
- Refus : report de 24 h (`mf_install_snooze_until`).
- Installation acceptée : `appinstalled` + clé `mf_install_prompt_installed`.
- Le popup d’installation est disjoint du popup de notifications (celui-ci
  n’apparaît qu’en mode standalone).

## Manifest

- `id: '/'`, `start_url: '/'`, `display: 'standalone'`.
- Icônes 192 et 512 + maskable 512.
- Installé depuis Android, l’icône est ajoutée à l’écran d’accueil par le
  mécanisme natif PWA.
- Sur iOS, l’ajout à l’écran d’accueil reste une action explicite Apple.
