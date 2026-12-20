'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { fetchPublicBadges, type ActivityBadges } from '@/lib/activity';
import { syncAppBadge } from '@/lib/app-badge';

interface BadgeContextValue extends ActivityBadges {
  refresh: () => Promise<void>;
}

const EMPTY: ActivityBadges = {
  messages: 0,
  announcements: 0,
  orders: 0,
  stock: 0,
  total: 0,
  updatedAt: '',
};

const BadgeContext = createContext<BadgeContextValue | null>(null);

export function BadgeProvider({ children }: { children: ReactNode }) {
  const [badges, setBadges] = useState<ActivityBadges>(EMPTY);
  const requestSequence = useRef(0);

  const refresh = useCallback(async () => {
    const sequence = ++requestSequence.current;
    try {
      const data = await fetchPublicBadges();
      if (sequence !== requestSequence.current) return;
      setBadges(data);
      syncAppBadge(data.total);
    } catch {
      // Les compteurs ne bloquent jamais la navigation.
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30000);
    const onFocus = () => void refresh();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    const onRefresh = () => void refresh();

    window.addEventListener('focus', onFocus);
    window.addEventListener('mf-badges-refresh', onRefresh);
    window.addEventListener('mf-order-tokens-changed', onRefresh);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('mf-badges-refresh', onRefresh);
      window.removeEventListener('mf-order-tokens-changed', onRefresh);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refresh]);

  const value = useMemo<BadgeContextValue>(() => ({ ...badges, refresh }), [badges, refresh]);
  return <BadgeContext.Provider value={value}>{children}</BadgeContext.Provider>;
}

export function useBadges(): BadgeContextValue {
  const context = useContext(BadgeContext);
  if (!context) throw new Error('useBadges doit être utilisé dans BadgeProvider');
  return context;
}
