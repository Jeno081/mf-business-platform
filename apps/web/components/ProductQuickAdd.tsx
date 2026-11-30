'use client';

import { useState } from 'react';
import type { Product } from '@/lib/api';

export function ProductQuickAdd({ product, onChoose }: { product: Product; onChoose: () => void }) {
  const [added, setAdded] = useState(false);
  const disabled = !product.inStock;

  function open(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    onChoose();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 600);
  }

  return (
    <button
      className={added ? 'product-quick-add is-added' : 'product-quick-add'}
      type="button"
      onClick={open}
      disabled={disabled}
      aria-label={`Choisir une variante de ${product.name}`}
      aria-haspopup="dialog"
    >
      {added ? '✓' : '+'}
    </button>
  );
}
