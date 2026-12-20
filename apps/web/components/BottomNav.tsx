'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useCart } from './CartProvider';
import { useBadges } from './BadgeProvider';
import { PwaInstall } from './PwaInstall';
import { PushSubscribe } from './PushSubscribe';
import {
  CartIcon,
  CloseIcon,
  GridIcon,
  HomeIcon,
  PlusIcon,
  ReceiptIcon,
} from './Icons';

const ITEMS = [
  { href: '/', label: 'Accueil', icon: HomeIcon },
  { href: '/catalogue', label: 'Boutique', icon: GridIcon },
  { href: '/panier', label: 'Panier', icon: CartIcon },
  { href: '/mes-commandes', label: 'Commandes', icon: ReceiptIcon },
] as const;

const PLUS_LINKS = [
  ['Tout le catalogue', '/catalogue'],
  ['Mes commandes', '/mes-commandes'],
  ['Notre maison', '/contact'],
  ['Contact', '/contact'],
] as const;

const TOPICS = [
  ['Livraison & retours', 'Bonjour, je souhaite des informations sur la livraison et les retours.'],
  ['Garantie 12 mois', 'Bonjour, je souhaite en savoir plus sur la garantie 12 mois.'],
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  const { orders } = useBadges();
  const [plusOpen, setPlusOpen] = useState(false);

  useEffect(() => {
    setPlusOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('mobile-plus-open', plusOpen);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPlusOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('mobile-plus-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [plusOpen]);

  function openChat(message: string) {
    setPlusOpen(false);
    window.dispatchEvent(new CustomEvent('mf-open-chat', { detail: { message } }));
  }

  function isActive(href: string): boolean {
    if (href === '/') return pathname === '/';
    if (href === '/catalogue') return pathname.startsWith('/catalogue') || pathname.startsWith('/produit');
    if (href === '/panier') return pathname.startsWith('/panier') || pathname.startsWith('/checkout');
    if (href === '/mes-commandes') return pathname.startsWith('/mes-commandes') || pathname.startsWith('/suivi');
    return pathname.startsWith(href);
  }

  return (
    <>
      <nav className="bottom-nav" aria-label="Navigation mobile">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? 'is-active' : undefined}
              aria-current={active ? 'page' : undefined}
            >
              <span className="bottom-nav__icon">
                <Icon />
                {item.href === '/panier' && count > 0 && (
                  <em className="bottom-nav__badge">{count}</em>
                )}
                {item.href === '/mes-commandes' && orders > 0 && (
                  <em className="bottom-nav__badge">{orders > 99 ? '99+' : orders}</em>
                )}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          className={plusOpen ? 'bottom-nav__plus is-active' : 'bottom-nav__plus'}
          type="button"
          onClick={() => setPlusOpen((open) => !open)}
          aria-label="Plus de liens et réglages"
          aria-expanded={plusOpen}
        >
          <span className="bottom-nav__icon">
            {plusOpen ? <CloseIcon /> : <PlusIcon />}
          </span>
          <span>Plus</span>
        </button>
      </nav>

      <div
        className={`mobile-plus-overlay ${plusOpen ? 'is-open' : ''}`}
        onClick={() => setPlusOpen(false)}
        aria-hidden={!plusOpen}
      >
        <aside
          className="mobile-plus"
          role="dialog"
          aria-modal="true"
          aria-label="Plus"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mobile-plus__head">
            <div>
              <span className="eyebrow">Maison Forlife</span>
              <h2>Plus</h2>
            </div>
            <button
              className="icon-btn"
              type="button"
              onClick={() => setPlusOpen(false)}
              aria-label="Fermer le menu"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="mobile-plus__links">
            {PLUS_LINKS.map(([label, href]) => (
              <Link key={label} href={href} onClick={() => setPlusOpen(false)}>
                <span>{label}</span>
                <em aria-hidden="true">→</em>
              </Link>
            ))}
            {TOPICS.map(([label, message]) => (
              <button key={label} type="button" onClick={() => openChat(message)}>
                <span>{label}</span>
                <em aria-hidden="true">→</em>
              </button>
            ))}
          </div>

          <div className="mobile-plus__contact">
            <a href="tel:+243811860632">+243 811 860 632</a>
            <a href="mailto:jenovicmulomba@gmail.com">jenovicmulomba@gmail.com</a>
            <p>Avenue de la République du Tchad, Kinshasa.</p>
          </div>

          <div className="mobile-plus__tools">
            <PwaInstall />
            <PushSubscribe />
          </div>

          <a
            className="btn btn--gold mobile-plus__whatsapp"
            href="https://wa.me/243811860632?text=Bonjour%20MF%20Business"
            target="_blank"
            rel="noopener"
          >
            Écrire sur WhatsApp
          </a>

          <p className="mobile-plus__legal">
            © 2026 MF Business · Paiement à la livraison · Livraison 24–48 h à Kinshasa
          </p>
        </aside>
      </div>
    </>
  );
}
