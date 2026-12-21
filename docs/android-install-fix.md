# Correctif installation Android

## Causes

1. `PwaInstall` (menu Plus / footer) n’écoutait `beforeinstallprompt` qu’après
   le montage React. Sur Android, l’événement peut être émis avant
   l’hydratation : le bouton disparaissait alors que Chrome avait déjà été
   empêché d’afficher son mini-bandage par `preventDefault()`.
2. Le popup d’installation ignorait un événement déjà capturé si une ancienne
   clé `mf_install_prompt_installed` restait présente après une désinstallation.
3. Le bouton Plus n’affichait aucun fallback si l’événement n’était pas encore
   disponible.

## Correctifs

- `beforeinstallprompt` est capturé dans le `<head>` avant React et stocké dans
  `window.__mfInstallPrompt`.
- `PwaInstall` lit ce stockage global, écoute `beforeinstallprompt` et
  `mf-install-available`, et affiche toujours le bouton (hors mode standalone).
- `InstallPrompt` consomme l’événement global, efface l’ancienne clé
  d’installation et ouvre le popup dès qu’un événement Chrome est disponible.
- Le bouton Plus et le popup appellent tous deux `event.prompt()` dans le geste
  utilisateur.
- Fallback explicite si l’événement n’existe pas : menu du navigateur.
- iOS conserve le parcours Partager → Sur l’écran d’accueil → Ajouter.
- Manifest vérifié : `id`, `start_url`, `display: standalone`, icônes 192/512
  et maskable, `prefer_related_applications: false`.
- Cache public `mf-business-v16`.

## Diagnostic Chrome

`Page.getInstallabilityErrors` renvoie une liste vide et le service worker
contrôle bien la page. Les prérequis d’installabilité Chrome sont donc valides.
