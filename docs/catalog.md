# API Catalogue — documentation

## Données importées

Le catalogue officiel du 21 décembre 2026 remplace l'ancien catalogue de
démonstration :

- **155 smartphones** ;
- **9 marques actives** (Samsung, Apple, Google, Huawei, Honor, Xiaomi, Oppo,
  Lenovo, Vivo) ;
- **155 variantes** et **155 images** (placeholder MF Business) ;
- **189 anciens produits archivés**, conservés pour l'historique des commandes ;
- une seule catégorie active : **Smartphones**.

Le détail des prix de gros, des prix de vente et des choix de normalisation est
dans [`catalog-2026-12.md`](catalog-2026-12.md).

Les images sont dans :

```text
apps/api/public/images/products/
```

Elles sont exposées sur :

```text
http://localhost:4000/images/products/mf-placeholder.svg
```

## Endpoints publics

| Méthode | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/products` | Liste paginée, recherche, filtres, tri |
| `GET` | `/api/v1/products/:slug` | Fiche complète |
| `GET` | `/api/v1/products/:slug/related` | Produits associés |
| `GET` | `/api/v1/brands` | Marques + nombre de produits |
| `GET` | `/api/v1/categories` | Catégories + nombre de produits |

### Paramètres de `/products`

| Paramètre | Valeurs | Défaut |
| --- | --- | --- |
| `page` | entier ≥ 1 | `1` |
| `perPage` | 1–60 | `24` |
| `search` | texte | — |
| `category` | slug de catégorie | — |
| `brand` | slug de marque | — |
| `minPrice` / `maxPrice` | USD | — |
| `featured` | `true` / `false` | — |
| `inStock` | `true` / `false` | — |
| `sort` | `newest`, `price-asc`, `price-desc`, `rating`, `name` | `newest` |

Exemples :

```text
GET /api/v1/products?search=iPhone%2015
GET /api/v1/products?category=smartphones&sort=price-asc&page=1
GET /api/v1/products?brand=samsung&inStock=true
GET /api/v1/products?minPrice=100&maxPrice=300
```

### Réponse liste

```json
{
  "data": [
    {
      "id": "…",
      "slug": "iphone-15-128-go",
      "name": "iPhone 15 128 Go",
      "subtitle": "Produit original",
      "series": "iPhone",
      "brand": { "id": "…", "name": "Apple", "slug": "apple" },
      "category": { "id": "…", "name": "Smartphones", "slug": "smartphones" },
      "price": 660,
      "compareAtPrice": null,
      "currency": "USD",
      "status": "ACTIVE",
      "rating": 0,
      "reviews": 0,
      "stock": 10,
      "inStock": true,
      "featured": false,
      "image": "/images/products/mf-placeholder.svg",
      "colors": [],
      "variants": [
        { "id": "…", "color": null, "storage": "128 Go", "stockQuantity": 10 }
      ]
    }
  ],
  "meta": { "page": 1, "perPage": 24, "total": 155, "totalPages": 7 }
}
```

### Fiche produit

`GET /api/v1/products/:slug` ajoute :

- `description`
- `features`
- `specs`
- `images`
- `metaTitle`, `metaDescription`
- `reviewsList`

## Endpoints admin

Tous protégés par JWT admin + RBAC.

| Méthode | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/admin/products` | Liste admin (brouillons inclus) |
| `POST` | `/api/v1/admin/products` | Création |
| `GET` | `/api/v1/admin/products/:id` | Détail admin |
| `PATCH` | `/api/v1/admin/products/:id` | Mise à jour |
| `DELETE` | `/api/v1/admin/products/:id` | Archivage logique |
| `PATCH` | `/api/v1/admin/variants/:id/stock` | Mouvement de stock |

Exemple de mouvement de stock :

```json
{
  "quantityDelta": 10,
  "type": "RESTOCK",
  "note": "Réapprovisionnement fournisseur"
}
```

Le stock ne peut jamais devenir négatif. Chaque mouvement crée une ligne
`InventoryMovement` avec l'administrateur auteur.

## Import du catalogue officiel

```bash
pnpm catalog:import
```

Le script :

- archive les produits qui ne figurent pas dans le manifeste officiel ;
- crée ou met à jour les 155 fiches ;
- applique le prix de vente `prix de gros × 1,10` ;
- crée la variante, l'image placeholder et les specs génériques si nécessaire ;
- vérifie que les 155 fiches sont actives avant d'archiver l'ancien catalogue ;
- est réexécutable sans doublon.

Le manifeste source est
`packages/database/prisma/seed-data/catalog-2026-12.json`.
`pnpm seed` pointe désormais vers le même import ; le seed historique de
188 produits est désactivé.

## Tests effectués

- `GET /products` → 155 produits.
- `GET /products?search=iPhone 15` → 8.
- `GET /products?search=Fold` → 14.
- `GET /products?category=smartphones` → 155.
- `GET /products?brand=apple` → 47.
- Image produit → `200 image/svg+xml`.
- Fiche `samsung-galaxy-z-fold-7-256-go` → 3 specs, 3 features, 1 image,
  1 variante active, prix 1 870,00 $.
- Admin : création, liste, mise à jour, archivage.
- 9 commandes et 11 lignes de commande historiques toujours présentes après
  archivage de l'ancien catalogue.
