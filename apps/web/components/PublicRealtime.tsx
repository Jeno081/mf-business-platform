'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { io } from 'socket.io-client';
import { API_URL } from '@/lib/api';

export function PublicRealtime() {
  const router = useRouter();

  useEffect(() => {
    const socket = io(API_URL, {
      auth: { role: 'public' },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 20,
      reconnectionDelayMax: 8000,
    });

    const refresh = () => router.refresh();
    socket.on('catalog:updated', refresh);

    return () => {
      socket.off('catalog:updated', refresh);
      socket.disconnect();
    };
  }, [router]);

  return null;
}
