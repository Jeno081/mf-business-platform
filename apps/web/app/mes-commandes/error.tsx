'use client';

import Link from 'next/link';

export default function OrdersError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="orders-page">
      <div className="container">
        <div className="orders-empty">
          <p className="eyebrow">Vos commandes</p>
          <h1 className="display">Impossible d’afficher vos commandes.</h1>
          <p>
            Vos achats restent enregistrés. Réessayez dans un instant ou retrouvez-les avec votre
            numéro de téléphone.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn--dark" type="button" onClick={reset}>
              Réessayer
            </button>
            <Link className="btn btn--outline" href="/contact">
              Nous contacter
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
