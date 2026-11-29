import { API_URL } from './api';

export interface StoredOrder {
  token: string;
}

const ORDER_TOKENS_KEY = 'mf_order_tokens';

export function readOrderTokens(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ORDER_TOKENS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function rememberOrderToken(token: string): void {
  if (typeof window === 'undefined') return;
  const current = readOrderTokens();
  const next = [token, ...current.filter((item) => item !== token)].slice(0, 30);
  window.localStorage.setItem(ORDER_TOKENS_KEY, JSON.stringify(next));
}

export function rememberOrderTokens(tokens: string[]): void {
  if (typeof window === 'undefined') return;
  const current = readOrderTokens();
  const next = [...tokens, ...current.filter((item) => !tokens.includes(item))].slice(0, 30);
  window.localStorage.setItem(ORDER_TOKENS_KEY, JSON.stringify(next));
}

export async function lookupOrders(phone: string) {
  const response = await fetch(`${API_URL}/api/v1/orders/lookup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
    cache: 'no-store',
  });
  const payload = (await response.json().catch(() => null)) as
    | { data?: Array<{ trackingToken: string }>; error?: { message?: string } }
    | null;
  if (!response.ok) {
    throw new Error(payload?.error?.message ?? 'Impossible de retrouver les commandes.');
  }
  return payload?.data ?? [];
}
