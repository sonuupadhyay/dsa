import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth.store';
import type { ApiResponse, CustomerSummary } from '@/types/api';

function resolveApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL || '').trim();
  if (!raw) return '/api';
  const withoutTrailing = raw.replace(/\/+$/, '');
  return withoutTrailing.endsWith('/api') ? withoutTrailing : `${withoutTrailing}/api`;
}

const baseURL = resolveApiBaseUrl();

export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  try {
    const response = await axios.post<
      ApiResponse<{ customer: CustomerSummary; accessToken: string }>
    >(`${baseURL}/customer/auth/refresh-token`, {}, { withCredentials: true });
    const { customer, accessToken } = response.data.data;
    useAuthStore.getState().setSession(customer, accessToken);
    return accessToken;
  } catch {
    useAuthStore.getState().clearSession();
    return null;
  } finally {
    refreshPromise = null;
  }
}

const AUTH_SKIP_REFRESH_PATHS = [
  '/customer/auth/login',
  '/customer/auth/register',
  '/customer/auth/refresh-token',
  '/customer/auth/verify-otp',
  '/customer/auth/request-otp',
  '/customer/auth/forgot-password',
  '/customer/auth/reset-password',
];

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & {
      _retry?: boolean;
    }) | undefined;

    if (!originalRequest || error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url || '';
    if (AUTH_SKIP_REFRESH_PATHS.some((path) => requestUrl.includes(path))) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    if (!refreshPromise) {
      refreshPromise = performRefresh();
    }
    const newAccessToken = await refreshPromise;

    if (!newAccessToken) {
      return Promise.reject(error);
    }

    if (originalRequest.headers) {
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
    }
    return api(originalRequest);
  }
);
