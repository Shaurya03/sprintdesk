import { create } from 'zustand';
import type { AuthUser, LoginCredentials } from '../types/auth';
import { login as loginRequest, refreshAccessToken, fetchCurrentUser } from '../services/authApi';
import {
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
  clearTokens,
} from '../services/tokenStore';
import { registerRefreshFailureHandler } from '../services/apiClient';

interface AuthState {
  user: AuthUser | null;
  status: 'idle' | 'checking' | 'authenticated' | 'unauthenticated';
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'idle',
  error: null,

  async login(credentials) {
    set({ error: null, status: 'checking' });
    try {
      const response = await loginRequest(credentials);
      setAccessToken(response.accessToken);
      setRefreshToken(response.refreshToken);
      set({
        user: {
          id: response.id,
          username: response.username,
          email: response.email,
          firstName: response.firstName,
          lastName: response.lastName,
          image: response.image,
        },
        status: 'authenticated',
      });
    } catch (err) {
      clearTokens();
      set({
        status: 'unauthenticated',
        error: 'Invalid username or password.',
      });
      throw err;
    }
  },

  logout() {
    clearTokens();
    set({ user: null, status: 'unauthenticated', error: null });
  },

  async restoreSession() {
    const existingRefreshToken = getRefreshToken();
    if (!existingRefreshToken) {
      set({ status: 'unauthenticated' });
      return;
    }

    set({ status: 'checking' });
    try {
      const { accessToken, refreshToken } = await refreshAccessToken(existingRefreshToken);
      setAccessToken(accessToken);
      setRefreshToken(refreshToken);

      const me = await fetchCurrentUser(accessToken);
      set({
        user: {
          id: me.id,
          username: me.username,
          email: me.email,
          firstName: me.firstName,
          lastName: me.lastName,
          image: me.image,
        },
        status: 'authenticated',
      });
    } catch {
      clearTokens();
      set({ user: null, status: 'unauthenticated' });
    }
  },
}));

registerRefreshFailureHandler(() => {
  useAuthStore.getState().logout();
});