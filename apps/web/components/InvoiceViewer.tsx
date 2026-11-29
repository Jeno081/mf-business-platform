'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface InvoiceViewerProps {
  open: boolean;
  src: string;
  filename: string;
  onClose: () => void;
}

export function InvoiceViewer({ open, src, filename, onClose }: InvoiceViewerProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let active = true;
    let objectUrl: string | null = null;
    setLoading(true);
    setError('');
    fetch(src, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('La facture est momentanément indisponible.');
        const blob = await response.blob();
        if (!active) return;
        objectUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
        setBlobUrl(objectUrl);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Facture indisponible.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, src]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.classList.add('invoice-is-open');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('invoice-is-open');
    };
  }, [open, onClose]);

  if (!open) return null;

  const content = (
    <div className="invoice-modal" role="dialog" aria-modal="true" aria-label="Facture PDF">
      <div className="invoice-modal__bar">
        <div>
          <span className="eyebrow">Document</span>
          <strong>{filename}</strong>
        </div>
        <div className="invoice-modal__actions">
          {blobUrl && (
            <a className="btn btn--dark btn--sm" href={blobUrl} download={filename}>
              Télécharger
            </a>
          )}
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Fermer la facture">
            ✕
          </button>
        </div>
      </div>
      <div className="invoice-modal__body">
        {loading && <p>Préparation de la facture…</p>}
        {error && <p className="checkout-error-box">{error}</p>}
        {blobUrl && (
          <>
            <iframe src={blobUrl} title={`Facture ${filename}`} />
            <p className="invoice-modal__hint">
              Si le PDF ne s’affiche pas, utilisez le bouton Télécharger ci-dessus.
            </p>
          </>
        )}
      </div>
    </div>
  );

  return typeof document === 'undefined' ? content : createPortal(content, document.body);
}
