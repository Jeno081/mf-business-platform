'use client';

import { useState } from 'react';
import { useCart } from './CartProvider';
import type { Product } from '@/lib/api';

export function ProductQuickAdd({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const variant = product.variants.find((item) => item.stockQuantity > 0) ?? product.variants[0];
  const disabled = !product.inStock;

  function add(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    const label = variant
      ? [variant.color, variant.storage].filter(Boolean).join(' · ')
      : null;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand.name,
      price: product.price,
      image: product.image,
      variantId: variant?.id ?? null,
      variantLabel: label,
      quantity: 1,
      stock: variant?.stockQuantity ?? product.stock,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  }

  return (
    <button
      className={added ? 'product-quick-add is-added' : 'product-quick-add'}
      type="button"
      onClick={add}
      disabled={disabled}
      aria-label={added ? 'Ajouté au panier' : `Ajouter ${product.name} au panier`}
    >
      {added ? '✓' : '+'}
    </button>
  );
}
