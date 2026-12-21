'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatPrice, imageUrl, type Product } from '@/lib/api';
import { StarIcon } from './Icons';
import { ProductQuickAdd } from './ProductQuickAdd';
import { ProductVariantSheet } from './ProductVariantSheet';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const image = imageUrl(product.image);
  const [sheetOpen, setSheetOpen] = useState(false);
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round((1 - product.price / product.compareAtPrice) * 100)
      : null;

  return (
    <>
      <article
        className="product-card"
        onClickCapture={(event) => {
          if ((event.target as Element).closest('.product-quick-add')) return;
          event.preventDefault();
          event.stopPropagation();
          setSheetOpen(true);
        }}
      >
        <div className="product-card__media">
          {product.badge && <span className="badge">{product.badge}</span>}
          {discount !== null && <span className="product-card__discount">-{discount}%</span>}
          <Link
            className="product-card__media-link"
            href={`/produit/${product.slug}`}
            aria-label={`Voir ${product.name}`}
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={product.imageAlt ?? product.name}
                width={900}
                height={900}
                loading={priority ? 'eager' : 'lazy'}
              />
            ) : (
              <span className="product-card__placeholder" aria-hidden="true" />
            )}
          </Link>
        </div>
        <Link className="product-card__body" href={`/produit/${product.slug}`}>
          <span className="product-card__brand">{product.brand.name}</span>
          <h3 className="product-card__name">{product.name}</h3>
          <p className="product-card__meta">{product.subtitle}</p>
          {(product.reviews > 0 || (product.stock > 0 && product.stock <= 5)) && (
            <div className="product-card__rating">
              {product.reviews > 0 && (
                <>
                  <StarIcon />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="product-card__reviews">({product.reviews})</span>
                </>
              )}
              {product.stock > 0 && product.stock <= 5 && (
                <span className="product-card__stock">Derniers exemplaires</span>
              )}
            </div>
          )}
          <div className="product-card__price">
            <span className="price">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="price__old">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>
        </Link>
        <ProductQuickAdd product={product} onChoose={() => setSheetOpen(true)} />
      </article>
      <ProductVariantSheet
        product={product}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </>
  );
}
