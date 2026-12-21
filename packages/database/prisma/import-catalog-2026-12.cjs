/* Import du catalogue officiel MF Business — version 2026-12-21.
 *
 * - Archive (sans supprimer) tous les produits qui ne figurent pas dans la liste.
 * - Crée ou met à jour les 155 fiches officielles.
 * - Prix affiché = prix de gros × 1,10.
 * - Une variante par fiche, stock initial 10 (à ajuster dans l'admin).
 * - Réexécutable sans doublon. Les opérations sont volontairement découpées :
 *   la création initiale est groupée, l'archivage n'intervient qu'après.
 */
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');

require('dotenv').config({
  path: path.resolve(__dirname, '../../../apps/api/.env'),
});

const { PrismaClient, Prisma } = require('../generated/prisma');

const prisma = new PrismaClient();
const CATALOG_PATH = path.join(__dirname, 'seed-data', 'catalog-2026-12.json');
const PLACEHOLDER_IMAGE = '/images/products/mf-placeholder.svg';
const DEFAULT_STOCK = 10;

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\+/g, ' plus ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function skuFor(slug, suffix = '') {
  const base = slug
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 54);
  const hash = createHash('sha1').update(slug).digest('hex').slice(0, 6).toUpperCase();
  return `MF26-${base}-${hash}${suffix}`.slice(0, 80);
}

function expectedRetail(wholesale) {
  return Math.round(Number(wholesale) * 1.1 * 100) / 100;
}

function getProductData(item, brandId, categoryId) {
  const capacity = item.capacity || null;
  const retail = new Prisma.Decimal(Number(item.retail).toFixed(2));
  const description = `${item.name} — produit original disponible chez MF Business à Kinshasa. Livraison rapide, paiement à la livraison et garantie 12 mois.`;
  const metaDescription = `${item.name} — produit original MF Business, Kinshasa. Livraison rapide, paiement à la livraison, garantie 12 mois.`.slice(0, 300);
  return {
    name: item.name,
    sku: skuFor(item.slug),
    subtitle: 'Produit original',
    series: item.series,
    badge: null,
    badgeTone: null,
    shortDescription: 'Produit original',
    description,
    keywords: `${item.name} ${item.brand} ${item.series} ${capacity || ''} smartphone original Kinshasa`,
    price: retail,
    compareAtPrice: null,
    currency: 'USD',
    status: 'ACTIVE',
    isFeatured: Boolean(item.featured),
    metaTitle: `${item.name} — ${item.brand}`,
    metaDescription,
    brandId,
    categoryId,
    deletedAt: null,
  };
}

async function main() {
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const items = Array.isArray(catalog) ? catalog : catalog.products;
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Catalogue vide ou invalide.');
  }

  for (const item of items) {
    if (!item.name || !item.brand || !item.series || !item.wholesale) {
      throw new Error(`Produit incomplet : ${JSON.stringify(item)}`);
    }
    if (Math.abs(expectedRetail(item.wholesale) - Number(item.retail)) > 0.001) {
      throw new Error(`Marge invalide pour ${item.name}: ${item.wholesale} → ${item.retail}`);
    }
    item.slug = item.slug || slugify(item.name);
    if (!item.slug) throw new Error(`Slug impossible pour ${item.name}`);
  }

  const names = items.map((item) => item.name);
  const slugs = items.map((item) => item.slug);
  if (new Set(names).size !== names.length) throw new Error('Noms de produits en double.');
  if (new Set(slugs).size !== slugs.length) throw new Error('Slugs de produits en double.');

  const category = await prisma.category.upsert({
    where: { slug: 'smartphones' },
    update: { name: 'Smartphones', isActive: true },
    create: {
      name: 'Smartphones',
      slug: 'smartphones',
      description: 'Téléphones neufs, scellés et garantis 12 mois.',
      position: 1,
      isActive: true,
    },
  });

  const brandByName = new Map();
  for (const name of [...new Set(items.map((item) => item.brand))]) {
    const slug = slugify(name);
    const brand = await prisma.brand.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
    brandByName.set(name, brand);
  }

  const targetSlugs = new Set(slugs);
  const existingProducts = await prisma.product.findMany({
    where: { slug: { in: slugs } },
    select: { id: true, slug: true },
  });
  const existingBySlug = new Map(existingProducts.map((product) => [product.slug, product]));
  const newItems = items.filter((item) => !existingBySlug.has(item.slug));
  const existingItems = items.filter((item) => existingBySlug.has(item.slug));

  let created = 0;
  let updated = 0;

  // Création groupée du premier import : cinq requêtes au lieu de plusieurs centaines.
  if (newItems.length > 0) {
    const productRows = [];
    const variantRows = [];
    const imageRows = [];
    const specRows = [];
    const featureRows = [];

    for (const item of newItems) {
      const brand = brandByName.get(item.brand);
      if (!brand) throw new Error(`Marque introuvable : ${item.brand}`);
      const productId = randomUUID();
      const variantSku = skuFor(item.slug, '-V1');
      const capacity = item.capacity || null;
      const productData = getProductData(item, brand.id, category.id);
      productRows.push({ id: productId, slug: item.slug, ...productData });

      variantRows.push({
        id: randomUUID(),
        productId,
        sku: variantSku,
        name: capacity || 'Capacité non précisée',
        storage: capacity,
        color: null,
        priceOverride: productData.price,
        stockQuantity: DEFAULT_STOCK,
        isActive: true,
      });
      imageRows.push({
        id: randomUUID(),
        productId,
        url: PLACEHOLDER_IMAGE,
        alt: item.name,
        position: 0,
      });
      const specs = [
        ['Capacité', capacity || 'Non précisée'],
        ['Marque', item.brand],
        ['Garantie', '12 mois'],
      ];
      specs.forEach(([label, value], position) => {
        specRows.push({ id: randomUUID(), productId, label, value, position });
      });
      const features = ['Produit original', 'Livraison rapide à Kinshasa', 'Paiement à la livraison'];
      features.forEach((text, position) => {
        featureRows.push({ id: randomUUID(), productId, text, position });
      });
    }

    await prisma.$transaction([
      prisma.product.createMany({ data: productRows }),
      prisma.productVariant.createMany({ data: variantRows }),
      prisma.productImage.createMany({ data: imageRows }),
      prisma.productSpec.createMany({ data: specRows }),
      prisma.productFeature.createMany({ data: featureRows }),
    ]);
    created = productRows.length;
  }

  // Mises à jour idempotentes des fiches déjà importées.
  for (const item of existingItems) {
    const brand = brandByName.get(item.brand);
    if (!brand) throw new Error(`Marque introuvable : ${item.brand}`);
    const existing = existingBySlug.get(item.slug);
    const productData = getProductData(item, brand.id, category.id);
    const product = await prisma.product.update({
      where: { id: existing.id },
      data: productData,
      select: { id: true },
    });
    const variantSku = skuFor(item.slug, '-V1');
    const capacity = item.capacity || null;
    await prisma.productVariant.upsert({
      where: { sku: variantSku },
      update: {
        productId: product.id,
        name: capacity || 'Capacité non précisée',
        storage: capacity,
        color: null,
        priceOverride: productData.price,
        isActive: true,
      },
      create: {
        productId: product.id,
        sku: variantSku,
        name: capacity || 'Capacité non précisée',
        storage: capacity,
        color: null,
        priceOverride: productData.price,
        stockQuantity: DEFAULT_STOCK,
        isActive: true,
      },
    });
    await prisma.productVariant.updateMany({
      where: { productId: product.id, sku: { not: variantSku } },
      data: { isActive: false },
    });
    const imageCount = await prisma.productImage.count({ where: { productId: product.id } });
    if (imageCount === 0) {
      await prisma.productImage.create({
        data: { productId: product.id, url: PLACEHOLDER_IMAGE, alt: item.name, position: 0 },
      });
    }
    const specCount = await prisma.productSpec.count({ where: { productId: product.id } });
    if (specCount === 0) {
      await prisma.productSpec.createMany({
        data: [
          { productId: product.id, label: 'Capacité', value: capacity || 'Non précisée', position: 0 },
          { productId: product.id, label: 'Marque', value: item.brand, position: 1 },
          { productId: product.id, label: 'Garantie', value: '12 mois', position: 2 },
        ],
      });
    }
    const featureCount = await prisma.productFeature.count({ where: { productId: product.id } });
    if (featureCount === 0) {
      await prisma.productFeature.createMany({
        data: [
          { productId: product.id, text: 'Produit original', position: 0 },
          { productId: product.id, text: 'Livraison rapide à Kinshasa', position: 1 },
          { productId: product.id, text: 'Paiement à la livraison', position: 2 },
        ],
      });
    }
    updated += 1;
  }

  // Vérifier que toutes les fiches cibles sont bien créées avant d'archiver l'ancien catalogue.
  const targetCount = await prisma.product.count({
    where: { slug: { in: slugs }, status: 'ACTIVE', deletedAt: null },
  });
  if (targetCount !== items.length) {
    throw new Error(`Import incomplet : ${targetCount}/${items.length} fiches actives. Ancien catalogue conservé.`);
  }

  const toArchive = await prisma.product.findMany({
    where: { deletedAt: null, slug: { notIn: slugs } },
    select: { id: true },
  });
  let archived = 0;
  if (toArchive.length > 0) {
    const ids = toArchive.map((product) => product.id);
    const [archiveProducts] = await prisma.$transaction([
      prisma.product.updateMany({
        where: { id: { in: ids } },
        data: { status: 'ARCHIVED', deletedAt: new Date(), isFeatured: false },
      }),
      prisma.productVariant.updateMany({
        where: { productId: { in: ids } },
        data: { isActive: false },
      }),
    ]);
    archived = archiveProducts.count;
  }

  const [activeProducts, archivedTotal, activeVariants, activeImages, brands, categories] = await Promise.all([
    prisma.product.count({ where: { status: 'ACTIVE', deletedAt: null } }),
    prisma.product.count({ where: { status: 'ARCHIVED' } }),
    prisma.productVariant.count({ where: { isActive: true } }),
    prisma.productImage.count({ where: { product: { status: 'ACTIVE', deletedAt: null } } }),
    prisma.brand.count(),
    prisma.category.count(),
  ]);

  const stats = {
    target: items.length,
    created,
    updated,
    archived,
    activeProducts,
    archivedProductsTotal: archivedTotal,
    activeVariants,
    activeImages,
    brands,
    categories,
    replacedAt: new Date().toISOString(),
  };

  await prisma.auditLog.create({
    data: {
      action: 'CATALOG_REPLACED',
      entityType: 'Catalog',
      entityId: catalog.version || 'catalog-2026-12',
      after: stats,
    },
  });

  console.log('--- Catalogue MF Business 2026-12 importé ---');
  console.log(JSON.stringify({
    ...stats,
    sample: items.slice(0, 3).map((item) => ({ name: item.name, wholesale: item.wholesale, retail: item.retail, slug: item.slug })),
  }, null, 2));
}

main()
  .catch((error) => {
    console.error('Import catalogue échoué :', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
