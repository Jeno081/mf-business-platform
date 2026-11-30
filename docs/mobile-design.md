# Design mobile — expérience app native

## Principes

Le site public se comporte comme une application mobile :

- header compact (56 px) + onglets catégories horizontaux ;
- footer classique supprimé sur mobile ;
- menu **Plus** en bottom sheet pour les liens secondaires, l’installation,
  les notifications et le contact ;
- bottom navigation 5 emplacements avec icônes 23 px, état actif en pillule ;
- transitions de page et retour haptique ;
- cartes produits compactes 2 colonnes avec ajout rapide ;
- scroll infini sur le catalogue.

## Navigation

```text
Accueil / Boutique / Panier / Commandes / Plus
```

Le bouton **Plus** ouvre une feuille sombre contenant :

- tout le catalogue, les commandes, livraison, garantie, contact ;
- l’installation PWA ;
- l’activation des notifications ;
- WhatsApp et le téléphone ;
- les mentions légales condensées.

Le footer complet reste affiché sur desktop uniquement.

## Catalogue

- 2 colonnes sur mobile.
- Image produit au ratio compact.
- Badge réduction calculé depuis `compareAtPrice`.
- Bouton **+** flottant pour ajouter la première variante disponible.
- Scroll infini : IntersectionObserver charge la page suivante à 500 px du bas.
- Le HTML initial reste rendu côté serveur pour le SEO.

## Micro-interactions

- `MobileExperience` ajoute une vibration de 8 ms sur les éléments interactifs
  si `navigator.vibrate` est disponible.
- Pression : réduction d’échelle sur les boutons et liens.
- Animation d’entrée de page : fondu + translation + scale.
- Feuille Plus : ouverture par translation verticale.
- Ajout panier : bouton **+** → **✓** vert pendant 1,4 s.

## Cache PWA

Le cache du service worker public est passé en `mf-business-v4` afin de forcer
la mise à jour des anciens assets après cette refonte.


## Corrections parcours d’achat

- WhatsApp retiré de la fiche produit et de l’écran de confirmation.
- Le panier est vidé automatiquement après création de la commande.
- Le bouton + et le tap sur une carte ouvrent une **bottom sheet de variante**.
- Un **pull-to-refresh** tactile a été ajouté comme secours réseau ; il ne
  remplace pas les événements Socket.io qui restent prioritaires.
- La page Commandes tolère les tokens expirés et les réponses partielles, et
  propose une erreur dédiée au lieu du message catalogue.
- Cache PWA porté à mf-business-v5.


## Finitions UX

- Panier du header masqué sur mobile (la bottom nav reste la source).
- Accueil mobile image-first, carrousel horizontal de produits vedettes.
- Menu Plus : livraison et garantie ouvrent le chat avec un message prérempli ;
  « Notre maison » et « Contact » ouvrent la page Contact.
- Modale de notifications à la première ouverture de la PWA installée :
  « Plus tard » / « Activer les notifications », permission native directe.
- Cache PWA mf-business-v6.
