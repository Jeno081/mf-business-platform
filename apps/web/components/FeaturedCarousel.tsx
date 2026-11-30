'use client';

import { useRef } from 'react';
import type { Product } from '@/lib/api';
import { ProductCard } from './ProductCard';

export function FeaturedCarousel({ products }: { products: Product[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  function scroll(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.min(320, track.clientWidth * 0.8), behavior: 'smooth' });
  }

  return (
    <div className="featured-carousel">
      <div className="featured-carousel__track" ref={trackRef}>
        {products.map((product, index) => (
          <div className="featured-carousel__item" key={product.id}>
            <ProductCard product={product} priority={index < 2} />
          </div>
        ))}
      </div>
      <div className="featured-carousel__nav" aria-hidden="true">
        <button type="button" onClick={() => scroll(-1)} aria-label="Produit précédent">
          ←
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label="Produit suivant">
          →
        </button>
      </div>
    </div>
  );
}
