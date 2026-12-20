'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchTrackedOrder, formatPrice, type OrderResponse } from '@/lib/api';
import {
  lookupOrders,
  readOrderTokens,
  rememberOrderTokens,
} from '@/lib/orders';
import { markOrdersSeen } from '@/lib/activity';

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  PREPARING: 'En préparation',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
  REFUNDED: 'Remboursée',
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function isRenderableOrder(order: OrderResponse | null): order is OrderResponse {
  return Boolean(
    order &&
      order.id &&
      order.orderNumber &&
      order.trackingToken &&
      typeof order.status === 'string' &&
      Array.isArray(order.items),
  );
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [looking, setLooking] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [error, setError] = useState('');

  async function loadFromTokens() {
    setLoading(true);
    setError('');
    try {
      const tokens = readOrderTokens();
      if (tokens.length === 0) {
        setOrders([]);
        return;
      }
      const results = await Promise.all(
        tokens.map((token) => fetchTrackedOrder(token).catch(() => null)),
      );
      const valid = results.filter(isRenderableOrder);
      const phoneHint = valid.find((order) => order.customer.phone)?.customer.phone;
      if (phoneHint) window.localStorage.setItem('mf_customer_phone', phoneHint);
      setOrders(valid);
      void markOrdersSeen(tokens).then(() => {
        window.dispatchEvent(new CustomEvent('mf-badges-refresh'));
      });
      if (tokens.length > 0 && valid.length === 0) {
        setError('Vos commandes n’ont pas pu être chargées. Réessayez ou utilisez votre téléphone.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger vos commandes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadFromTokens();
    const refresh = () => {
      if (document.visibilityState === 'visible') void loadFromTokens();
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function lookup(event: React.FormEvent) {
    event.preventDefault();
    setLooking(true);
    setError('');
    try {
      const found = await lookupOrders(phone);
      if (found.length === 0) {
        setError('Aucune commande ne correspond à ce numéro.');
        return;
      }
      rememberOrderTokens(found.map((order) => order.trackingToken));
      window.localStorage.setItem('mf_customer_phone', phone);
      window.dispatchEvent(new CustomEvent('mf-order-tokens-changed'));
      const full = await Promise.all(
        found.map((order) => fetchTrackedOrder(order.trackingToken).catch(() => null)),
      );
      setOrders(full.filter(isRenderableOrder));
      void markOrdersSeen(found.map((order) => order.trackingToken)).then(() => {
        window.dispatchEvent(new CustomEvent('mf-badges-refresh'));
      });
      setLookupOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recherche impossible.');
    } finally {
      setLooking(false);
    }
  }

  return (
    <main className="orders-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Fil d’Ariane">
          <Link href="/">Accueil</Link>
          <span aria-hidden="true">/</span>
          <span>Mes commandes</span>
        </nav>

        <header className="orders-head">
          <div>
            <p className="eyebrow">Votre histoire avec la maison</p>
            <h1 className="display">
              Mes <em>commandes.</em>
            </h1>
            <p>Retrouvez vos achats, leur statut et vos factures.</p>
          </div>
          <button className="btn btn--outline" type="button" onClick={() => setLookupOpen((open) => !open)}>
            Retrouver par téléphone
          </button>
        </header>

        {lookupOpen && (
          <form className="orders-lookup" onSubmit={lookup}>
            <label className="field">
              <span>Numéro utilisé lors de la commande</span>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+243 811 860 632"
                autoComplete="tel"
              />
            </label>
            <button className="btn btn--dark" type="submit" disabled={looking || !phone.trim()}>
              {looking ? 'Recherche…' : 'Retrouver mes commandes'}
            </button>
          </form>
        )}

        {error && <div className="checkout-error-box" role="alert">{error}</div>}

        {loading ? (
          <p className="orders-empty">Chargement de vos commandes…</p>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <h2 className="display">Aucune commande sur cet appareil.</h2>
            <p>
              Vos commandes apparaissent ici après un achat. Vous pouvez aussi les retrouver
              avec le numéro de téléphone utilisé au checkout.
            </p>
            <Link className="btn btn--dark" href="/catalogue">Explorer la boutique</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="order-card__top">
                  <div>
                    <span className="order-card__number">{order.orderNumber}</span>
                    <span className="order-card__date">{formatDate(order.createdAt)}</span>
                  </div>
                  <span className={`order-card__status order-card__status--${order.status.toLowerCase()}`}>
                    {STATUS_LABELS[order.status] ?? order.status}
                  </span>
                </div>
                <div className="order-card__body">
                  <div>
                    <span>Articles</span>
                    <strong>{order.items.reduce((sum, item) => sum + (item.quantity || 0), 0)}</strong>
                  </div>
                  <div>
                    <span>Total</span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>
                  <div className="order-card__items">
                    {order.items.slice(0, 2).map((item) => item.productName).join(' · ')}
                  </div>
                </div>
                <div className="order-card__actions">
                  <Link className="btn btn--dark" href={`/suivi/${order.trackingToken}`}>
                    Suivre la commande
                  </Link>
                  {order.status !== 'PENDING' && order.status !== 'CANCELLED' && (
                    <Link className="order-card__invoice" href={`/suivi/${order.trackingToken}`}>
                      Voir la facture
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
