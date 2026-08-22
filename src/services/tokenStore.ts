/**
 * Token storage strategy (per assignment spec):
 * - Access token: kept in memory only (module-level variable). Lost on
 *   refresh, which is intentional; it forces the silent-refresh-on-load
 *   path to run.
 * - Refresh token: persisted in localStorage as a stand-in for an httpOnly
 *   cookie, which is how this would be done in a real backend-backed app.
 */

const REFRESH_TOKEN_KEY = 'sprintdesk_refresh_token';

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token: string | null): void {
  if (token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}

export function clearTokens(): void {
  accessToken = null;
  setRefreshToken(null);
}