'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { fetchOrderInvoice } from '@/lib/api';

interface AdminInvoiceViewerProps {
  open: boolean;
  orderId: string;
  orderNumber: string;
  token: string | null;
  onClose: () => void;
}

export function AdminInvoiceViewer({
  open,
  orderId,
  orderNumber,
  token,
  onClose,
}: AdminInvoiceViewerProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !token) return;
    let active = true;
    let objectUrl: string | null = null;
    setLoading(true);
    setError('');
    fetchOrderInvoice(token, orderId)
      .then((blob) => {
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
  }, [open, orderId, token]);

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
          <span className="admin-eyebrow">Document</span>
          <strong>FAC-{orderNumber}.pdf</strong>
        </div>
        <div className="invoice-modal__actions">
          {blobUrl && (
            <a className="admin-btn admin-btn--dark" href={blobUrl} download={`FAC-${orderNumber}.pdf`}>
              Télécharger
            </a>
          )}
          <button className="admin-btn admin-btn--ghost" type="button" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
      <div className="invoice-modal__body">
        {loading && <p>Préparation de la facture…</p>}
        {error && <p className="admin-alert admin-alert--danger">{error}</p>}
        {blobUrl && (
          <>
            <iframe src={blobUrl} title={`Facture ${orderNumber}`} />
            <p className="invoice-modal__hint">
              Si le PDF ne s’affiche pas, utilisez le bouton Télécharger.
            </p>
          </>
        )}
      </div>
    </div>
  );

  return typeof document === 'undefined' ? content : createPortal(content, document.body);
}
