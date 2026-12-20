'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { io, type Socket } from 'socket.io-client';
import { API_URL } from '@/lib/api';
import { readOrderTokens } from '@/lib/orders';

export function PublicRealtime() {
  const router = useRouter();

  useEffect(() => {
    let socket: Socket | null = null;

    const refreshCatalog = () => {
      const path = window.location.pathname;
      if (path.startsWith('/checkout') || path.startsWith('/panier')) return;
      router.refresh();
    };
    const refreshBadges = () => {
      window.dispatchEvent(new CustomEvent('mf-badges-refresh'));
    };

    const connect = () => {
      socket?.disconnect();
      socket = io(API_URL, {
        auth: { role: 'public', orderTokens: readOrderTokens() },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 20,
        reconnectionDelayMax: 8000,
      });
      socket.on('catalog:updated', refreshCatalog);
      socket.on('announcement:created', refreshBadges);
      socket.on('order:updated', refreshBadges);
    };

    connect();
    window.addEventListener('mf-order-tokens-changed', connect);

    return () => {
      window.removeEventListener('mf-order-tokens-changed', connect);
      socket?.disconnect();
    };
  }, [router]);

  return null;
}
