'use client';

import { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    if (!/chunk|loading/i.test(error.message)) return;
    const key = 'mf_chunk_reload';
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    window.location.reload();
  }, [error]);

  return (
    <main className="container" style={{ padding: '120px 0', minHeight: '60vh' }}>
      <p className="eyebrow">Un instant</p>
      <h1 className="display">La page n’a pas pu se charger.</h1>
      <p style={{ maxWidth: 520, marginTop: 18, color: 'var(--muted)' }}>
        Vérifiez votre connexion, puis réessayez. Vos commandes et vos informations restent
        enregistrées.
      </p>
      <button
        className="btn btn--dark"
        type="button"
        onClick={() => {
          sessionStorage.removeItem('mf_chunk_reload');
          reset();
        }}
        style={{ marginTop: 26 }}
      >
        Réessayer
      </button>
    </main>
  );
}
