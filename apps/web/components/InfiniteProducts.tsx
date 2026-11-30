'use client';

import { useEffect, useRef, useState } from 'react';
import { getProducts, type Product, type ProductQuery, type ProductsResponse } from '@/lib/api';
import { ProductCard } from './ProductCard';

interface InfiniteProductsProps {
  initialProducts: Product[];
  initialMeta: ProductsResponse['meta'];
  query: ProductQuery;
}

export function InfiniteProducts({ initialProducts, initialMeta, query }: InfiniteProductsProps) {
  const [products, setProducts] = useState(initialProducts);
  const [page, setPage] = useState(initialMeta.page);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(initialMeta.page >= initialMeta.totalPages);
  const sentinel = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    setProducts(initialProducts);
    setPage(initialMeta.page);
    setDone(initialMeta.page >= initialMeta.totalPages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProducts, initialMeta.page, initialMeta.totalPages]);

  async function loadMore() {
    if (loadingRef.current || done) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const next = page + 1;
      const result = await getProducts({ ...query, page: next, perPage: 24 });
      setProducts((current) => {
        const known = new Set(current.map((item) => item.id));
        return [...current, ...result.data.filter((item) => !known.has(item.id))];
      });
      setPage(next);
      setDone(next >= result.meta.totalPages);
    } catch {
      setDone(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!sentinel.current || done) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore();
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, page, query.search, query.category, query.brand, query.sort, query.minPrice, query.maxPrice, query.inStock]);

  return (
    <>
      <div className="catalogue-grid">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 3} />
        ))}
        {loading &&
          Array.from({ length: 2 }, (_, index) => (
            <div className="product-card product-card--skeleton" key={`skeleton-${index}`} aria-hidden="true">
              <div className="skeleton skeleton--media" />
              <div className="product-card__body">
                <span className="skeleton skeleton--line" />
                <span className="skeleton skeleton--line skeleton--short" />
              </div>
            </div>
          ))}
      </div>
      <div ref={sentinel} className="catalogue-infinite" aria-live="polite">
        {loading ? 'Chargement…' : done ? (products.length > 0 ? 'Vous avez tout vu.' : '') : 'Descendez pour voir plus'}
      </div>
    </>
  );
}
