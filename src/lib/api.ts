import * as SecureStore from 'expo-secure-store';
import type { Tokens } from '@/lib/types';

/** Production API by default; EXPO_PUBLIC_API_URL overrides it (e.g. http://localhost:4000 in the simulator) */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api-artinfokorea.com';

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

const TOKEN_KEY = 'holy365.tokens';
let cached: Tokens | null | undefined;
const listeners = new Set<(tokens: Tokens | null) => void>();

export async function readTokens(): Promise<Tokens | null> {
  if (cached !== undefined) return cached;
  try {
    const raw = await SecureStore.getItemAsync(TOKEN_KEY);
    cached = raw ? (JSON.parse(raw) as Tokens) : null;
  } catch {
    cached = null;
  }
  return cached;
}

export async function writeTokens(tokens: Tokens | null): Promise<void> {
  cached = tokens;
  try {
    if (tokens) await SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }));
    else await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // keychain unavailable — keep the session in memory only
  }
  listeners.forEach(listener => listener(tokens));
}

export function onTokens(listener: (tokens: Tokens | null) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function raw<T>(method: string, path: string, body?: unknown, accessToken?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/holy365${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'Accept-Language': 'en', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('network', 'Could not reach the server. Check your connection.', 0);
  }
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(json?.code ?? 'unknown', json?.message ?? response.statusText, response.status);
  return json?.item as T;
}

let refreshing: Promise<Tokens | null> | null = null;

/** Refresh once even when several requests expire together */
function refreshTokens(): Promise<Tokens | null> {
  refreshing ??= (async () => {
    const tokens = await readTokens();
    if (!tokens) return null;
    try {
      const next = await raw<Tokens>('POST', '/auths/refresh', { refreshToken: tokens.refreshToken });
      await writeTokens(next);
      return next;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await writeTokens(null);
      return null;
    } finally {
      setTimeout(() => (refreshing = null), 0);
    }
  })();
  return refreshing;
}

/** Calls with the access token; on expiry refreshes once and retries */
export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const tokens = await readTokens();
  try {
    return await raw<T>(method, path, body, tokens?.accessToken);
  } catch (error) {
    if (!(error instanceof ApiError) || error.code !== 'HOLY365-AUTH-001' || !tokens) throw error;
    const next = await refreshTokens();
    if (!next) throw error;
    return raw<T>(method, path, body, next.accessToken);
  }
}

export const publicApi = raw;

/** Server errors come with Korean messages — show plain English instead */
export function errorText(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Something went wrong. Please try again.';
  if (error.code === 'network') return error.message;
  if (error.code === 'HOLY365-AUTH-009') return 'Sign in failed. Please try again.';
  if (error.status === 401) return 'Please sign in again.';
  return 'Something went wrong. Please try again.';
}
