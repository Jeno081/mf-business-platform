'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const THRESHOLD = 68;

export function PullToRefresh() {
  const router = useRouter();
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const pullRef = useRef(0);
  const refreshingRef = useRef(false);
  const tracking = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;

    const setDistance = (value: number) => {
      pullRef.current = value;
      setPull(value);
    };

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || window.scrollY > 0 || refreshingRef.current) return;
      const target = event.target as Element | null;
      if (target?.closest('input, textarea, select, .chat-panel, .mobile-plus, .variant-sheet, .mobile-category-tabs, .bottom-nav')) {
        return;
      }
      startY.current = event.touches[0].clientY;
      tracking.current = true;
    };

    const onMove = (event: TouchEvent) => {
      if (!tracking.current || event.touches.length !== 1) return;
      const delta = event.touches[0].clientY - startY.current;
      if (delta <= 0) {
        setDistance(0);
        return;
      }
      if (window.scrollY > 0) {
        tracking.current = false;
        setDistance(0);
        return;
      }
      if (event.cancelable) event.preventDefault();
      setDistance(Math.min(96, delta * 0.55));
    };

    const onEnd = () => {
      if (!tracking.current) return;
      tracking.current = false;
      if (pullRef.current < THRESHOLD) {
        setDistance(0);
        return;
      }
      refreshingRef.current = true;
      setRefreshing(true);
      router.refresh();
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        refreshingRef.current = false;
        setRefreshing(false);
        setDistance(0);
      }, 850);
    };

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd, { passive: true });
    document.addEventListener('touchcancel', onEnd, { passive: true });

    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onEnd);
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [router]);

  const visible = pull > 4 || refreshing;
  const ready = pull >= THRESHOLD;

  return (
    <div
      className={`pull-refresh ${visible ? 'is-visible' : ''} ${ready ? 'is-ready' : ''} ${refreshing ? 'is-refreshing' : ''}`}
      style={{ transform: `translate(-50%, ${refreshing ? 14 : Math.max(0, pull - 48)}px)` }}
      aria-hidden={!visible}
    >
      <span className="pull-refresh__icon">{refreshing ? '' : '↓'}</span>
      <span>{refreshing ? 'Actualisation…' : ready ? 'Relâchez pour actualiser' : 'Tirez pour actualiser'}</span>
    </div>
  );
}
