'use client';

import { useState } from 'react';

const PUBLIC_URL = 'https://mf-business-platform.vercel.app/';

export default function QrCodePage() {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(PUBLIC_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="admin-page">
      <section className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Boutique</p>
          <h2>
            Un scan, <em>la boutique.</em>
          </h2>
          <p>
            Ce QR code ouvre directement l’application publique MF Business. Imprimez-le ou
            partagez-le pour faire découvrir la boutique.
          </p>
        </div>
      </section>

      <div className="admin-qr-grid">
        <section className="admin-panel admin-qr-card">
          <div className="admin-qr-card__frame">
            <div className="admin-qr-card__brand">
              <span className="admin-logo">MF</span>
              <div>
                <strong>Maison Forlife</strong>
                <em>Business · Kinshasa</em>
              </div>
            </div>
            <img
              src="/qr/mf-business-app-qr.png"
              alt="QR code de l’application MF Business"
              width={520}
              height={520}
            />
            <p>Scannez pour ouvrir la boutique</p>
          </div>
        </section>

        <section className="admin-panel admin-qr-info">
          <div className="admin-panel__head">
            <div>
              <p className="admin-eyebrow">Lien public</p>
              <h3>Application client</h3>
            </div>
          </div>
          <p className="admin-settings-copy">
            Le QR code redirige vers l’adresse officielle du site public. Le client peut ensuite
            installer l’application depuis la bannière d’installation.
          </p>
          <code className="admin-qr-url">{PUBLIC_URL}</code>

          <div className="admin-qr-actions">
            <a
              className="admin-btn admin-btn--primary"
              href="/qr/mf-business-app-qr.png"
              download="qr-code-mf-business.png"
            >
              Télécharger PNG
            </a>
            <a
              className="admin-btn admin-btn--outline"
              href="/qr/mf-business-app-qr.svg"
              download="qr-code-mf-business.svg"
            >
              Télécharger SVG
            </a>
            <button
              className="admin-btn admin-btn--outline"
              type="button"
              onClick={() => window.print()}
            >
              Imprimer
            </button>
            <a
              className="admin-btn admin-btn--ghost"
              href="/qr/mf-business-app-qr.png"
              target="_blank"
              rel="noopener"
            >
              Ouvrir en grand
            </a>
          </div>

          <hr className="admin-hr" />
          <div className="admin-qr-actions">
            <button className="admin-btn admin-btn--dark" type="button" onClick={copyLink}>
              {copied ? 'Lien copié ✓' : 'Copier le lien'}
            </button>
            <a
              className="admin-btn admin-btn--outline"
              href={PUBLIC_URL}
              target="_blank"
              rel="noopener"
            >
              Ouvrir la boutique ↗
            </a>
          </div>

          <div className="admin-qr-help">
            <h4>Conseils d’impression</h4>
            <ul>
              <li>Format conseillé : 8 × 8 cm minimum.</li>
              <li>Gardez le fond clair et une marge blanche autour du code.</li>
              <li>Vérifiez le scan sur un téléphone avant impression.</li>
              <li>Sur Android, l’installation se lance directement depuis le popup.</li>
              <li>Sur iPhone, le client passe par Partager → Sur l’écran d’accueil.</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
