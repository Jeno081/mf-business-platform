# Compteurs & badges d’activité

## Source de vérité (base de données)

- Messages : `Message.readAt` (non lus).
- Annonces : `AnnouncementRead` (lecture persistée par `visitorToken`).
- Commandes : `Order.customerSeenAt` + `updatedAt` pour les mises à jour client.
- Stock admin : produits actifs ayant une variante avec `stockQuantity <= 1`.

## Endpoints

```text
POST /api/v1/activity/public
POST /api/v1/activity/announcements/read
POST /api/v1/activity/orders/seen
GET  /api/v1/admin/activity/summary
```

## Application publique

- `BadgeProvider` interroge le résumé, expose les compteurs et accepte les
  rafraîchissements.
- `navigator.setAppBadge(total)` est appelé dans `syncAppBadge()`, avec
  `clearAppBadge()` à zéro et fallback silencieux.
- Header : cloche = annonces non lues.
- Bottom nav : Commandes = mises à jour de commande non consultées.
- Chat flottant : messages non lus.
- Panier : badge local existant.
- Mark read : ouverture des annonces, du chat, de la liste ou du suivi de
  commande.
- Temps réel : Socket.io `announcement:created`, `order:updated`, événements
  chat + polling de sécurité toutes les 30 s.

## Back-office

- `AdminChatProvider` charge `/api/v1/admin/activity/summary`.
- Sidebar : Messages, Commandes en attente, Alertes stock.
- Badge d’icône admin mis à jour avec le total.
- Rafraîchissement sur événements Socket.io (messages, commandes, catalogue)
  + polling 30 s.
- Les commandes en attente restent comptées tant qu’elles ne sont pas
  confirmées ; les alertes stock disparaissent quand le stock est corrigé.

## Cache PWA

- Public : `mf-business-v12`.
- Admin : `mf-admin-v2`.
