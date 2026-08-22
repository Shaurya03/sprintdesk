import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import { apiClient } from '../apiClient';
import * as authApi from '../authApi';
import { setAccessToken, setRefreshToken, getAccessToken, clearTokens } from '../tokenStore';

function make401Error(config: AxiosRequestConfig) {
  const error: any = new Error('Request failed with status code 401');
  error.config = config;
  error.response = { status: 401, data: {}, statusText: 'Unauthorized', headers: {}, config };
  error.isAxiosError = true;
  return error;
}

describe('apiClient auth interceptor', () => {
  beforeEach(() => {
    clearTokens();
    vi.restoreAllMocks();
  });

  it('attaches the bearer token from the token store to outgoing requests', async () => {
    setAccessToken('initial-access-token');

    apiClient.defaults.adapter = vi.fn(async (config: AxiosRequestConfig) => {
      return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse;
    });

    await apiClient.get('/tasks');

    const adapter = apiClient.defaults.adapter as ReturnType<typeof vi.fn>;
    const sentConfig = adapter.mock.calls[0][0] as AxiosRequestConfig;
    expect(sentConfig.headers?.Authorization).toBe('Bearer initial-access-token');
  });

  it('performs exactly one silent refresh and retries the original request on a 401', async () => {
    setAccessToken('expired-access-token');
    setRefreshToken('valid-refresh-token');

    const refreshSpy = vi.spyOn(authApi, 'refreshAccessToken').mockResolvedValue({
      accessToken: 'fresh-access-token',
      refreshToken: 'rotated-refresh-token',
    });

    let callCount = 0;
    apiClient.defaults.adapter = vi.fn(async (config: AxiosRequestConfig) => {
      callCount += 1;
      if (callCount === 1) throw make401Error(config);
      return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse;
    });

    const response = await apiClient.get('/tasks');

    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(refreshSpy).toHaveBeenCalledWith('valid-refresh-token');
    expect(response.status).toBe(200);
    expect(callCount).toBe(2);
    expect(getAccessToken()).toBe('fresh-access-token');
  });

  it('retries the original request with the newly refreshed token in the Authorization header', async () => {
    setAccessToken('expired-access-token');
    setRefreshToken('valid-refresh-token');

    vi.spyOn(authApi, 'refreshAccessToken').mockResolvedValue({
      accessToken: 'brand-new-token',
      refreshToken: 'rotated-refresh-token',
    });

    const seenAuthHeaders: (string | undefined)[] = [];
    let callCount = 0;
    apiClient.defaults.adapter = vi.fn(async (config: AxiosRequestConfig) => {
      callCount += 1;
      seenAuthHeaders.push(config.headers?.Authorization as string | undefined);
      if (callCount === 1) throw make401Error(config);
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse;
    });

    await apiClient.get('/tasks');

    expect(seenAuthHeaders[0]).toBe('Bearer expired-access-token');
    expect(seenAuthHeaders[1]).toBe('Bearer brand-new-token');
  });

  it('does not retry a second time if the retried request also fails with 401', async () => {
    setAccessToken('expired-access-token');
    setRefreshToken('valid-refresh-token');

    vi.spyOn(authApi, 'refreshAccessToken').mockResolvedValue({
      accessToken: 'fresh-access-token',
      refreshToken: 'rotated-refresh-token',
    });

    let callCount = 0;
    apiClient.defaults.adapter = vi.fn(async (config: AxiosRequestConfig) => {
      callCount += 1;
      throw make401Error(config);
    });

    await expect(apiClient.get('/tasks')).rejects.toBeTruthy();
    expect(callCount).toBe(2);
  });

  it('rejects immediately without calling refresh when there is no refresh token', async () => {
    setAccessToken('expired-access-token');

    const refreshSpy = vi.spyOn(authApi, 'refreshAccessToken');

    apiClient.defaults.adapter = vi.fn(async (config: AxiosRequestConfig) => {
      throw make401Error(config);
    });

    await expect(apiClient.get('/tasks')).rejects.toBeTruthy();
    expect(refreshSpy).not.toHaveBeenCalled();
  });
});