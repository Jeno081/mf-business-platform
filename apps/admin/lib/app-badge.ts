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
      if (nav.setAppBadge) {
        void nav.setAppBadge(count).catch(() => {});
      }
      return;
    }
    if (nav.clearAppBadge) {
      void nav.clearAppBadge().catch(() => {});
    } else if (nav.setAppBadge) {
      void nav.setAppBadge(0).catch(() => {});
    }
  } catch {
    // API Badging non supportée : fallback silencieux.
  }
}
