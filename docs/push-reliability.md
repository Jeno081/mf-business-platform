# Fiabilité des notifications push

## Causes corrigées

1. Deux logiques d’activation différentes (popup et menu Plus). Le popup
   pouvait afficher « activé » sans mettre à jour l’état du composant Plus.
   Toute l’activation passe maintenant par `lib/push-client.ts`.
2. L’abonnement n’était pas toujours relié à la conversation chat ni au
   téléphone du client. `/push/subscribe` accepte désormais `guestToken`,
   `phone` et `visitorToken`; le serveur stocke les trois.
3. Les notifications de statut de commande ne visaient que le dernier
   `customerPushToken`. Elles visent maintenant le jeton ET tous les
   abonnements du téléphone.
4. `navigator.serviceWorker.ready` et `getToken()` pouvaient bloquer
   indéfiniment. Des timeouts explicites transforment un blocage en erreur
   lisible, sans faux positif.
5. Le service worker pouvait échouer à s’installer si les scripts Firebase
   CDN étaient inaccessibles. L’initialisation Firebase est protégée par un
   `try/catch`; le service worker PWA reste installable.
6. Le compteur de badge de l’icône est désormais envoyé dans les charges
   push (`data.badge`). Le service worker appelle `setAppBadge()` en
   arrière-plan quand l’API est disponible.

## Activation en un clic

- Permission native demandée directement dans le geste utilisateur.
- `syncPushSubscription()` est partagé et dédupliqué (`activeSync`).
- `mf_push_enabled` n’est écrit qu’après succès HTTP de `/push/subscribe`.
- L’événement `mf-push-changed` synchronise immédiatement l’état du menu Plus.
- Les états « denied », « ios-install » et « error » ne sont jamais affichés
  comme activés.

## iOS

- Web Push nécessite iOS 16.4+ et une application ajoutée à l’écran d’accueil.
- Sans installation, le message d’instruction est explicite.
- L’ajout à l’écran d’accueil reste une action utilisateur imposée par Apple.

## Badges

- Les badges in-app restent alimentés par l’API d’activité et Socket.io.
- En arrière-plan, les push transmettent le total (`data.badge`) et le service
  worker met à jour le badge d’icône si l’API Badging est disponible.
- Sans API Badging (navigateur non installé ou système ancien), fallback
  silencieux.
- Cache public `mf-business-v15`, cache admin `mf-admin-v4`.
