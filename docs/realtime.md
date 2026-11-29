# Temps réel & réactivité

## Architecture

Socket.io est utilisé pour :

- le chat client ↔ admin ;
- les événements admin : commandes, produits, stocks ;
- les événements publics : catalogue et suivi de commande.

### Rooms

```text
admin:inbox          → tous les administrateurs connectés
catalog              → tous les visiteurs publics
conversation:<id>    → un client et l’admin sur une conversation
order:<id>           → suivi d’une commande précise
```

## Événements

```text
order:created        → admin
order:updated        → admin + room order:<id>
catalog:updated      → public + admin
conversation:updated → admin (liste et non-lus)
message:new          → conversation
message:read         → conversation
```

## Public

- `PublicRealtime` monte une connexion publique dans le layout.
- `catalog:updated` déclenche `router.refresh()` : prix, stock et fiches sont
  rechargés immédiatement sans navigation manuelle.
- Les fetch du catalogue passent en `cache: 'no-store'`.
- La page de suivi ouvre un socket avec le jeton de commande et met à jour
  le statut dès `order:updated`.

## Admin

- `AdminChatProvider` reçoit les événements et les rediffuse dans l’application.
- Dashboard, Commandes, Produits et Stocks se rechargent automatiquement.
- Le détail commande met à jour le statut de façon optimiste puis confirme avec
  l’API ; rollback si erreur.
- Le son est déclenché à l’arrivée d’une commande ou d’un message.

## Optimistic UI

- Chat client : message temporaire affiché immédiatement, remplacé par le
  message serveur ; rollback si l’envoi échoue.
- Statut commande admin : affichage immédiat du nouveau statut avant la réponse.
- Panier : déjà optimiste côté client.

## Fichiers

- `apps/api/src/lib/chat-realtime.ts`
- `apps/api/src/realtime/chat.ts`
- `apps/web/components/PublicRealtime.tsx`
- `apps/web/components/ChatWidget.tsx`
- `apps/admin/components/AdminChatProvider.tsx`
- pages admin dashboard / commandes / produits / stocks.
