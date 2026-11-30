'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { formatPrice, type Product } from '@/lib/api';
import { useCart } from './CartProvider';
import { CloseIcon } from './Icons';

interface ProductVariantSheetProps {
  product: Product;
  open: boolean;
  onClose: () => void;
  onAdded?: () => void;
}

export function ProductVariantSheet({ product, open, onClose, onAdded }: ProductVariantSheetProps) {
  const { addItem } = useCart();
  const available = product.variants.filter((variant) => variant.stockQuantity > 0);
  const initial = available[0] ?? product.variants[0];
  const [variantId, setVariantId] = useState(initial?.id ?? '');
  const [quantity, setQuantity] = useState(1);

  const variant = product.variants.find((item) => item.id === variantId) ?? initial;
  const label = variant ? [variant.color, variant.storage].filter(Boolean).join(' · ') : 'Standard';
  const stock = variant?.stockQuantity ?? product.stock;
  const disabled = !product.inStock || stock <= 0;

  useEffect(() => {
    if (!open) return;
    const next = available[0] ?? product.variants[0];
    setVariantId(next?.id ?? '');
    setQuantity(1);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.classList.add('variant-sheet-open');
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('variant-sheet-open');
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product.id]);

  function add() {
    if (disabled) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand.name,
      price: product.price,
      image: product.image,
      variantId: variant?.id ?? null,
      variantLabel: variant ? label : null,
      quantity,
      stock,
    });
    onAdded?.();
    onClose();
  }

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="variant-sheet-overlay" onClick={onClose}>
      <aside
        className="variant-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`Choisir ${product.name}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="variant-sheet__head">
          <div>
            <span className="eyebrow">{product.brand.name}</span>
            <h2>{product.name}</h2>
            <p>{formatPrice(product.price)}</p>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Fermer">
            <CloseIcon />
          </button>
        </div>

        <div className="variant-sheet__options">
          {product.variants.map((option) => {
            const optionLabel = [option.color, option.storage].filter(Boolean).join(' · ');
            const out = option.stockQuantity <= 0;
            return (
              <button
                key={option.id}
                type="button"
                className={`variant-sheet__option ${option.id === variant?.id ? 'is-active' : ''}`}
                onClick={() => {
                  setVariantId(option.id);
                  setQuantity(1);
                }}
                disabled={out}
              >
                <span>{optionLabel || 'Standard'}</span>
                <em>{out ? 'Épuisé' : `${option.stockQuantity} en stock`}</em>
              </button>
            );
          })}
        </div>

        <div className="variant-sheet__row">
          <div className="quantity">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              aria-label="Diminuer la quantité"
            >
              −
            </button>
            <span>{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(10, value + 1))}
              aria-label="Augmenter la quantité"
            >
              +
            </button>
          </div>
          <strong>{formatPrice(product.price * quantity)}</strong>
        </div>

        <button className="btn btn--dark variant-sheet__add" type="button" onClick={add} disabled={disabled}>
          Ajouter au panier
        </button>
        <Link className="variant-sheet__link" href={`/produit/${product.slug}`} onClick={onClose}>
          Voir la fiche complète →
        </Link>
      </aside>
    </div>,
    document.body,
  );
}
