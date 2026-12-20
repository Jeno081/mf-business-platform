interface BadgingApi {
  setAppBadge?: (contents?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
}

/**
 * Met à jour le badge de l'icône PWA. Silencieux si l'API n'est pas supportée.
 */
export function syncAppBadge(count: number): void {
  if (typeof navigator === 'undefined') return;
  const nav = navigator as unknown as BadgingApi;
  try {
    if (count > 0) {
      void nav.setAppBadge?.(count).catch(() => {});
    } else {
      void nav.clearAppBadge?.().catch(() => {});
    }
  } catch {
    // API Badging non supportée : fallback silencieux.
  }
}
