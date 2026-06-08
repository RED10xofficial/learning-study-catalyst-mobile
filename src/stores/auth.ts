import type { Href } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { API_BASE_URL } from '@/lib/config';
import type { UserData } from '@/lib/api';

const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';
const USER_KEY = 'authUser';

interface AuthState {
  hydrated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: UserData | null;
  /** Set before setSession on login; consumed by root auth guard for navigation. */
  postLoginHref: Href | null;
  setPostLoginHref: (href: Href | null) => void;
  consumePostLoginHref: () => Href | null;
  hydrate: () => Promise<void>;
  setSession: (accessToken: string, refreshToken: string, user: UserData) => Promise<void>;
  setToken: (accessToken: string) => Promise<void>;
  setRefreshToken: (refreshToken: string) => Promise<void>;
  updateMembership: (membershipType: string, membershipSource?: string) => Promise<void>;
  clearAuth: () => Promise<void>;
  isAuthenticated: () => boolean;
  isPremiumUser: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  hydrated: false,
  accessToken: null,
  refreshToken: null,
  user: null,
  postLoginHref: null,

  setPostLoginHref(href) {
    set({ postLoginHref: href });
  },

  consumePostLoginHref() {
    const href = get().postLoginHref;
    set({ postLoginHref: null });
    return href;
  },

  async hydrate() {
    const [accessToken, refreshToken, userJson] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_KEY),
      SecureStore.getItemAsync(REFRESH_KEY),
      SecureStore.getItemAsync(USER_KEY),
    ]);
    let user: UserData | null = null;
    if (userJson) {
      try {
        user = JSON.parse(userJson) as UserData;
      } catch {
        user = null;
      }
    }
    set({ accessToken, refreshToken, user, hydrated: true });
  },

  async setSession(accessToken, refreshToken, user) {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_KEY, accessToken),
      SecureStore.setItemAsync(REFRESH_KEY, refreshToken),
      SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)),
    ]);
    set({ accessToken, refreshToken, user });
  },

  async setToken(accessToken) {
    await SecureStore.setItemAsync(ACCESS_KEY, accessToken);
    set({ accessToken });
  },

  async setRefreshToken(refreshToken) {
    await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
    set({ refreshToken });
  },

  async updateMembership(membershipType, membershipSource) {
    const { user } = get();
    if (!user) return;
    const next = { ...user, membershipType, membershipSource };
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(next));
    set({ user: next });
  },

  async clearAuth() {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_KEY),
      SecureStore.deleteItemAsync(REFRESH_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);
    set({ accessToken: null, refreshToken: null, user: null });
  },

  isAuthenticated() {
    return !!get().accessToken;
  },

  isPremiumUser() {
    return get().user?.membershipType === 'premium';
  },
}));

export async function nativeRefresh(): Promise<string> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) throw new Error('No refresh token');

  const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Client': 'native',
    },
    body: JSON.stringify({ refreshToken }),
  });
  const json = await res.json();
  if (json.status !== 'success' || !json.data?.accessToken) {
    throw new Error('Refresh failed');
  }
  await useAuthStore.getState().setToken(json.data.accessToken);
  if (json.data.refreshToken) {
    await useAuthStore.getState().setRefreshToken(json.data.refreshToken);
  }
  return json.data.accessToken as string;
}
