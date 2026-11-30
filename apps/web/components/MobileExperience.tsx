'use client';

import { useEffect } from 'react';

export function MobileExperience() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const interactive = target?.closest('a, button, [role="button"]');
      if (!interactive || interactive.hasAttribute('data-no-haptic')) return;
      if (typeof navigator.vibrate === 'function') {
        navigator.vibrate(8);
      }
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return null;
}
