import { API_BASE_URL, R2_PUBLIC_URL } from '@/lib/config';
import { nativeRefresh, useAuthStore } from '@/stores/auth';

export interface ApiResponse<T = unknown> {
  status: 'success' | 'error';
  code: number;
  message: string;
  data: T | null;
  errors: Record<string, string[]> | string | null;
  meta: Record<string, unknown> | null;
  links: Record<string, string> | null;
}

export interface AuthData {
  accessToken: string;
  refreshToken?: string;
}

export interface UserData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  membershipType: string;
  membershipSource?: string;
  createdAt?: string;
}

export type LoginResponse = ApiResponse<AuthData>;
export type MeResponse = ApiResponse<{ user: UserData }>;
export type RegisterResponse = ApiResponse<{ user: UserData }>;

const SKIP_REFRESH = new Set([
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
]);

let refreshInFlight: Promise<string> | null = null;
let onAuthFailureHandler: (() => void) | null = null;

export function configureApiAuth(onAuthFailure: () => void) {
  onAuthFailureHandler = onAuthFailure;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const NATIVE_HEADERS = { 'X-Client': 'native' };

export async function apiFetch<T = unknown>(
  path: string,
  options: {
    method?: HttpMethod;
    body?: unknown;
    token?: string;
    headers?: Record<string, string>;
  } = {},
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, token: explicitToken, headers: extraHeaders = {} } = options;

  const getEffectiveToken = () =>
    explicitToken ?? useAuthStore.getState().accessToken ?? '';

  const buildHeaders = (tok: string): Record<string, string> => ({
    'Content-Type': 'application/json',
    ...NATIVE_HEADERS,
    ...extraHeaders,
    ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
  });

  const bodyInit = body !== undefined ? { body: JSON.stringify(body) } : {};

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: buildHeaders(getEffectiveToken()),
    ...bodyInit,
  });

  const json: ApiResponse<T> = await res.json();

  if (res.status === 401 && !SKIP_REFRESH.has(path)) {
    try {
      if (!refreshInFlight) {
        refreshInFlight = nativeRefresh().finally(() => {
          refreshInFlight = null;
        });
      }
      const newToken = await refreshInFlight;
      const retryRes = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: buildHeaders(newToken),
        ...bodyInit,
      });
      return retryRes.json() as Promise<ApiResponse<T>>;
    } catch {
      await useAuthStore.getState().clearAuth();
      onAuthFailureHandler?.();
      return json;
    }
  }

  return json;
}

export function forgotPasswordApi(email: string) {
  return apiFetch<null>('/auth/forgot-password', {
    method: 'POST',
    body: { email, portal: 'student' },
  });
}

export function resetPasswordApi(token: string, password: string) {
  return apiFetch<null>('/auth/reset-password', {
    method: 'POST',
    body: { token, password },
  });
}

export function getImageSrc(key: string | null | undefined): string | null {
  if (!key) return null;
  if (!R2_PUBLIC_URL) return null;
  return `${R2_PUBLIC_URL.replace(/\/+$/, '')}/${key}`;
}

export async function logoutApi() {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (refreshToken) {
    await apiFetch('/auth/logout', {
      method: 'POST',
      body: { refreshToken },
    }).catch(() => undefined);
  }
  await useAuthStore.getState().clearAuth();
}
