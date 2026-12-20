import { API_URL } from './api';
import { readOrderTokens } from './orders';

const VISITOR_KEY = 'mf_visitor_token';
const CHAT_TOKEN_KEY = 'mf_chat_guest_token';

export interface ActivityBadges {
  messages: number;
  announcements: number;
  orders: number;
  stock: number;
  total: number;
  updatedAt: string;
}

function createVisitorToken(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `visitor-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function getVisitorToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    const stored = window.localStorage.getItem(VISITOR_KEY);
    if (stored && stored.length >= 8) return stored;
    const token = createVisitorToken();
    window.localStorage.setItem(VISITOR_KEY, token);
    return token;
  } catch {
    return createVisitorToken();
  }
}

export function getStoredChatToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(CHAT_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function fetchPublicBadges(): Promise<ActivityBadges> {
  const response = await fetch(`${API_URL}/api/v1/activity/public`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify({
      visitorToken: getVisitorToken(),
      chatToken: getStoredChatToken() ?? undefined,
      orderTokens: readOrderTokens(),
    }),
  });
  const payload = (await response.json().catch(() => null)) as
    | { data?: ActivityBadges }
    | null;
  if (!response.ok || !payload?.data) {
    throw new Error('Compteurs indisponibles.');
  }
  return payload.data;
}

export async function markAnnouncementsRead(announcementIds?: string[]): Promise<void> {
  await fetch(`${API_URL}/api/v1/activity/announcements/read`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      visitorToken: getVisitorToken(),
      ...(announcementIds?.length ? { announcementIds } : {}),
    }),
  });
}

export async function markOrdersSeen(orderTokens: string[]): Promise<void> {
  if (orderTokens.length === 0) return;
  await fetch(`${API_URL}/api/v1/activity/orders/seen`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderTokens }),
  });
}
