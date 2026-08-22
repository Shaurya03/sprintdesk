import axios from 'axios';
import type { LoginCredentials, LoginResponse, RefreshResponse } from '../types/auth';

const DUMMY_JSON_BASE = 'https://dummyjson.com';

/**
 * A separate, un-intercepted axios instance for raw auth calls.
 * This must NOT go through the interceptor client (apiClient.ts),
 * otherwise a failed refresh could recursively trigger another refresh.
 */
const authHttp = axios.create({
  baseURL: DUMMY_JSON_BASE,
});

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await authHttp.post<LoginResponse>('/auth/login', {
    username: credentials.username,
    password: credentials.password,
    expiresInMins: 1,
  });
  return response.data;
}

export async function refreshAccessToken(refreshToken: string): Promise<RefreshResponse> {
  const response = await authHttp.post<RefreshResponse>('/auth/refresh', {
    refreshToken,
    expiresInMins: 1,
  });
  return response.data;
}

export async function fetchCurrentUser(accessToken: string) {
  const response = await authHttp.get('/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return response.data;
}