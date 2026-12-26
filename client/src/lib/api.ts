import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth.store';
import type { ApiResponse, CustomerSummary } from '@/types/api';

function resolveApiBaseUrl(): { url: string; configured: boolean } {
  const raw = (import.meta.env.VITE_API_BASE_URL || '').trim();
  if (!raw) {
    if (import.meta.env.PROD) {
      return { url: '', configured: false };
    }
    return { url: '/api', configured: true };
  }
  const withoutTrailing = raw.replace(/\/+$/, '');
  const normalized = withoutTrailing.endsWith('/api')
    ? withoutTrailing
    : `${withoutTrailing}/api`;
  return { url: normalized, configured: true };
}

const resolved = resolveApiBaseUrl();
export const isApiConfigured = resolved.configured;
const baseURL = resolved.url;

if (!isApiConfigured) {
  console.error(
    '[NSC Portal] Missing VITE_API_BASE_URL environment variable in production. Set VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api in Vercel and redeploy.'
  );
}

export const api = axios.create({
  baseURL: baseURL || undefined,
  withCredentials: true,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (!isApiConfigured) {
    return Promise.reject(
      new Error(
        'Production API URL is not configured. Please set VITE_API_BASE_URL in Vercel Environment Variables and redeploy.'
      )
    );
  }
  const token = useAuthStore.getState().accessToken;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

export function performRefresh(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  if (!isApiConfigured) {
    useAuthStore.getState().clearSession();
    return Promise.resolve(null);
  }
  refreshPromise = axios
    .post<ApiResponse<{ customer: CustomerSummary; accessToken: string }>>(
      `${baseURL}/customer/auth/refresh-token`,
      {},
      { withCredentials: true }
    )
    .then((response) => {
      const { customer, accessToken } = response.data.data;
      useAuthStore.getState().setSession(customer, accessToken);
      return accessToken;
    })
    .catch(() => {
      useAuthStore.getState().clearSession();
      return null;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

const AUTH_SKIP_REFRESH_PATHS = [
  '/public/',
  '/health',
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
    const newAccessToken = await performRefresh();

    if (!newAccessToken) {
      return Promise.reject(error);
    }

    if (originalRequest.headers) {
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
    }
    return api(originalRequest);
  }
);
