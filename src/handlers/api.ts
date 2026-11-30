/**
 * Shared API layer for all FinSight frontend handlers.
 *
 * - Base path: /api (Vite proxies to the Spring Boot backend).
 * - Auth: JWT stored in localStorage, sent as Authorization: Bearer <token>.
 *   (The backend is stateless; cookies were never used by it.)
 * - Responses: POST/PATCH/PUT/DELETE mutations return the backend envelope
 *   { timestamp, statusCode, status, note, token, record } and are unwrapped
 *   here; GET endpoints return raw payloads and pass through untouched.
 * - Errors: non-2xx responses throw ApiError with the backend `note` message.
 */

const BASE = '/api';
const TOKEN_KEY = 'finsight_jwt';

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, JWT_PLACEHOLDER(token));
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // storage unavailable (private mode) — session won't survive reload
  }
}

// Kept as an identity shim for future normalization; avoids storing
// surrounding whitespace from copy-paste mistakes.
function JWT_PLACEHOLDER(token: string): string {
  return token.trim();
}

export function clearToken() {
  setToken(null);
}

export interface Envelope<T = unknown> {
  timestamp: string | number;
  statusCode: number;
  status: string;
  note: string;
  token?: string | null;
  record?: T | null;
}

export function isEnvelope(value: unknown): value is Envelope {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return 'statusCode' in v && 'status' in v && 'note' in v;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { ...options.headers };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  let payload: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const message = isEnvelope(payload)
      ? payload.note
      : `Request failed: ${response.status} ${response.statusText}`;
    throw new ApiError(message, response.status, payload);
  }

  if (isEnvelope(payload)) {
    if (payload.token) {
      setToken(payload.token);
    }
    return (payload.record ?? payload) as T;
  }

  return payload as T;
}
