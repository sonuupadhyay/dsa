import type { Response } from 'express';
import { env } from '../config/env.js';

export const REFRESH_COOKIE_NAME = 'nsc_refresh_token';
export const ACCESS_COOKIE_NAME = 'nsc_access_token';

function baseCookieOptions() {
  const isSecure = env.NODE_ENV === 'production' || env.COOKIE_SECURE;
  return {
    httpOnly: true,
    secure: isSecure,
    // Cross-origin Vercel frontend -> Render backend requires SameSite=None + Secure
    sameSite: (isSecure ? 'none' : 'lax') as 'none' | 'lax',
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string
): void {
  const refreshMaxAgeMs = env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000;

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...baseCookieOptions(),
    path: '/api/customer/auth',
    maxAge: refreshMaxAgeMs,
  });

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...baseCookieOptions(),
    path: '/api',
    maxAge: 15 * 60 * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...baseCookieOptions(),
    path: '/api/customer/auth',
  });
  res.clearCookie(ACCESS_COOKIE_NAME, {
    ...baseCookieOptions(),
    path: '/api',
  });
}
