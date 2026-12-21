# Catalogue officiel MF Business — 21 décembre 2026

## Résumé

Le catalogue de production a été remplacé par la liste officielle fournie par
MF Business.

| Élément | Valeur |
| --- | --- |
| Date d'import | 21 décembre 2026 |
| Produits actifs | **155** |
| Variantes actives | **155** |
| Images actives | **155** (placeholder MF Business) |
| Anciens produits archivés | **189** |
| Marques actives | **9** |
| Catégorie active | Smartphones |
| Devise | USD |
| Formule | prix affiché = prix de gros × 1,10 |
| Stock initial | 10 par référence, à ajuster dans l'admin |

## Répartition par marque

| Marque | Produits |
| --- | ---: |
| Samsung | 81 |
| Apple | 47 |
| Google | 14 |
| Huawei | 3 |
| Honor | 3 |
| Xiaomi (Redmi) | 3 |
| Oppo | 2 |
| Lenovo | 1 |
| Vivo | 1 |
| **Total** | **155** |

## Règles appliquées

1. **Une fiche par capacité** : une ligne de la liste = un produit, avec son
   propre prix et sa propre variante. Exemple : Galaxy Z Fold 7 256 Go et
   Galaxy Z Fold 7 512 Go sont deux fiches distinctes.
2. **Marge de 10 %** : le prix de vente est calculé depuis le prix de gros,
   arrondi au centime. Exemples :
   - 420 $ → **462,00 $**
   - 495 $ → **544,50 $**
   - 1 100 $ → **1 210,00 $**
   - 1 850 $ → **2 035,00 $**
3. **Prix cohérents partout** : le prix produit, le prix de variante
   (`priceOverride`), le panier, la commande et l'admin utilisent le même
   montant calculé.
4. **Anciens produits archivés** : ils sont masqués de la boutique publique et
   de l'admin, mais conservés en base pour l'historique des commandes. Aucun
   produit n'a été supprimé physiquement.
5. **Anciens paniers** : la clé de panier locale passe à `mf-cart-v2`. Les
   paniers contenant les anciens produits ne peuvent plus être commandés.
6. **Images** : un placeholder MF Business est utilisé pour toutes les fiches
   en attendant les photos officielles. Aucune image d'un autre modèle n'a été
   réutilisée.

## Corrections et choix validés par le client

- Le premier bloc générique Pixel (Pixel Fold 580 $, Pixel 6simple, Pixel 6pro,
  Pixel 7simple, Pixel 7pro) a été ignoré ; la **liste Google Pixel détaillée**
  est la seule utilisée.
- Coquilles évidentes corrigées :
  - `ZFlip7 (255Gb)` → **256 Go** ;
  - `MS22simple` → **S22** ;
  - `QqiPhone 12promax` → **iPhone 12 Pro Max** ;
  - `Google Pixel Fold 9pro XL` → **Google Pixel 9 Pro XL** ;
  - `Pixel 5s / 6s / 7s` → **Pixel 5 / 6 / 7** (formulation « simple »).
- Les lignes sans capacité (Pixel 10 Pro, Pixel 10 Pro Fold, Lenovo, Redmi,
  Honor, Oppo, Nova, Huawei Y70/P40, Vivo 15) sont créées avec la variante
  **« Capacité non précisée »**, sans inventer de stockage.
- La mention finale « tous les iPhone 18 et modèles récents » n'a pas été
  importée : aucun modèle, prix ou capacité n'était fourni.

## Traçabilité

Le manifeste source avec les prix de gros, les prix de vente et les slugs est :

```text
packages/database/prisma/seed-data/catalog-2026-12.json
```

L'import est réexécutable :

```bash
pnpm catalog:import
```

Le script :

```text
packages/database/prisma/import-catalog-2026-12.cjs
```

Il vérifie que :

- chaque prix de vente correspond bien à `prix de gros × 1,10` ;
- les 155 fiches cibles sont actives avant d'archiver l'ancien catalogue ;
- les noms et slugs sont uniques ;
- les variantes cibles sont actives et les images sont présentes.

`pnpm seed` pointe désormais également vers ce nouvel import. Le seed historique
de 188 produits est désactivé pour éviter de réintroduire l'ancien catalogue.

## Vérifications effectuées

- 155 produits actifs, 155 variantes actives, 155 images actives.
- Comparaison automatique des 155 prix importés avec le manifeste : **0 écart**.
- Stock initial : 10 par variante ; toutes les images utilisent le placeholder.
- 189 anciens produits archivés, toujours présents pour l'historique.
- 9 commandes et 11 lignes de commande historiques conservées.
- Réexécution de l'import testée : 0 création, 155 mises à jour, 0 archivage
  supplémentaire. Le stock n'est pas réinitialisé.
- Commande de test : 2 × Samsung Galaxy Z Fold 3 256 Go à 544,50 $ ;
  sous-total et total serveur de 1 089,00 $, stock décrémenté puis restauré.
- Catégories vides (Tablettes, Audio, Accessoires) masquées des filtres publics ;
  la navigation publique pointe vers les marques utiles et la catégorie
  Smartphones.
