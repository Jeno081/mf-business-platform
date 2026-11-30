import type { Metadata } from 'next';
import Link from 'next/link';
import { FeaturedCarousel } from '@/components/FeaturedCarousel';
import { HomeCategoryRail } from '@/components/HomeCategoryRail';
import { ProductCard } from '@/components/ProductCard';
import {
  ArrowIcon,
  HeadsetIcon,
  SearchIcon,
  ShieldIcon,
  StarIcon,
  TruckIcon,
} from '@/components/Icons';
import { formatPrice, getHomeData, imageUrl } from '@/lib/api';

export const metadata: Metadata = {
  title: 'MF Business — La tech choisie avec soin | Kinshasa',
  description:
    'iPhone, Samsung, Huawei, Xiaomi, iPad et accessoires authentiques. Livraison 24–48 h à Kinshasa, garantie 12 mois.',
};

const TESTIMONIAL = {
  quote:
    'J’hésitais entre deux modèles. On m’a demandé ce que j’en ferais avant de me conseiller. Deux mois après, aucun regret.',
  name: 'Alain K.',
  detail: 'iPhone 15',
};

export default async function HomePage() {
  const { featured, categories, brands, hero, promoProducts, totalProducts } = await getHomeData();
  const heroImage = imageUrl(hero.image);
  const essentials = promoProducts.slice(0, 3);

  return (
    <main className="mhome" id="main">
      <section className="mhome-top">
        <Link className="mhome-search" href="/catalogue" aria-label="Rechercher dans le catalogue">
          <SearchIcon />
          <span>Rechercher un iPhone, un iPad, un accessoire…</span>
          <em aria-hidden="true">→</em>
        </Link>
      </section>

      <section className="mhome-hero">
        <div className="mhome-hero__copy">
          <p className="eyebrow">Maison Forlife · Kinshasa</p>
          <h1>
            La tech qui vous ressemble, <em>livrée avec soin.</em>
          </h1>
          <p>
            Des appareils authentiques, sélectionnés par des humains. Garantie 12 mois,
            livraison 24–48 h.
          </p>
          <div className="mhome-hero__actions">
            <Link className="mhome-btn mhome-btn--gold" href="/catalogue">
              Explorer la sélection <ArrowIcon />
            </Link>
            <span>{totalProducts} références</span>
          </div>
        </div>
        <Link className="mhome-hero__product" href={`/produit/${hero.slug}`}>
          <span className="mhome-hero__glow" aria-hidden="true" />
          <div className="mhome-hero__media">
            {heroImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={heroImage} alt={hero.imageAlt ?? hero.name} width={900} height={900} />
            )}
          </div>
          <div className="mhome-hero__meta">
            <span>Sélection de la maison</span>
            <strong>{hero.name}</strong>
            <em>{formatPrice(hero.price)}</em>
          </div>
          <span className="mhome-hero__arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
      </section>

      <div className="mhome-trust" aria-label="Nos engagements">
        <span>
          <TruckIcon /> Livraison 24–48 h
        </span>
        <span>
          <ShieldIcon /> Garantie 12 mois
        </span>
        <span>
          <HeadsetIcon /> Conseil humain
        </span>
      </div>

      <section className="mhome-section" id="categories">
        <div className="mhome-section__head">
          <div>
            <p className="eyebrow">Explorer</p>
            <h2>Par univers.</h2>
          </div>
          <Link href="/catalogue">Tout voir →</Link>
        </div>
        <HomeCategoryRail categories={categories} />
      </section>

      <section className="mhome-section mhome-section--featured" id="featured">
        <div className="mhome-section__head">
          <div>
            <p className="eyebrow">La sélection</p>
            <h2>Les favoris du moment.</h2>
          </div>
          <Link href="/catalogue">Tout voir →</Link>
        </div>
        <FeaturedCarousel products={featured} />
        <div className="mhome-product-grid mhome-product-grid--desktop">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </div>
      </section>

      <section className="mhome-promo">
        <div className="mhome-promo__media">
          {promoProducts[0]?.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl(promoProducts[0].image) ?? ''}
              alt={promoProducts[0].imageAlt ?? promoProducts[0].name}
              width={900}
              height={900}
            />
          )}
        </div>
        <div className="mhome-promo__copy">
          <p className="eyebrow">Les essentiels</p>
          <h2>
            Les détails qui <em>changent tout.</em>
          </h2>
          <p>Une coque, un chargeur, un câble qui tient. Choisis avec la même exigence que le reste.</p>
          <Link className="mhome-btn mhome-btn--light" href="/catalogue?category=accessoires">
            Voir les accessoires <ArrowIcon />
          </Link>
        </div>
      </section>

      <section className="mhome-section">
        <div className="mhome-section__head">
          <div>
            <p className="eyebrow">À compléter</p>
            <h2>Les essentiels.</h2>
          </div>
          <Link href="/catalogue">Tout voir →</Link>
        </div>
        <div className="mhome-product-grid">
          {essentials.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mhome-manifesto">
        <div>
          <p className="eyebrow eyebrow--light">La maison</p>
          <h2>
            Une boutique de quartier, <em>des exigences de maison.</em>
          </h2>
        </div>
        <div className="mhome-manifesto__stats">
          <div>
            <strong>{totalProducts}</strong>
            <span>références</span>
          </div>
          <div>
            <strong>12</strong>
            <span>mois de garantie</span>
          </div>
          <div>
            <strong>24–48 h</strong>
            <span>à Kinshasa</span>
          </div>
        </div>
        <div className="mhome-manifesto__values">
          <span>Appareils vérifiés</span>
          <span>Paiement à la livraison</span>
          <span>Conseil avant tout</span>
        </div>
      </section>

      <section className="mhome-brands">
        <p>Les marques de la maison</p>
        <div>
          {brands.slice(0, 8).map((brand) => (
            <span key={brand.id}>{brand.name}</span>
          ))}
        </div>
      </section>

      <section className="mhome-section mhome-section--reviews">
        <div className="mhome-section__head">
          <div>
            <p className="eyebrow">Ils ont acheté chez nous</p>
            <h2>La confiance se raconte.</h2>
          </div>
        </div>
        <article className="mhome-review">
          <div className="mhome-review__stars" aria-label="5 étoiles sur 5">
            {Array.from({ length: 5 }).map((_, index) => (
              <StarIcon key={index} />
            ))}
          </div>
          <blockquote>« {TESTIMONIAL.quote} »</blockquote>
          <footer>
            <span>{TESTIMONIAL.name.charAt(0)}</span>
            <div>
              <strong>{TESTIMONIAL.name}</strong>
              <em>{TESTIMONIAL.detail}</em>
            </div>
          </footer>
        </article>
      </section>

      <section className="mhome-cta">
        <p className="eyebrow">Un doute, une hésitation ?</p>
        <h2>
          Parlons de votre <em>prochain téléphone.</em>
        </h2>
        <p>Un conseiller vous répond, sans jargon et sans pression.</p>
        <Link className="mhome-btn mhome-btn--light" href="/contact">
          Parler à la maison <ArrowIcon />
        </Link>
      </section>
    </main>
  );
}
