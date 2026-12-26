import type { Request, Response } from 'express';
import { env } from '../config/env.js';

export const REFRESH_COOKIE_NAME = 'nsc_refresh_token';
export const ACCESS_COOKIE_NAME = 'nsc_access_token';

function isHttpsRequest(req?: Request): boolean {
  if (env.NODE_ENV === 'production' || env.COOKIE_SECURE) return true;
  if (!req) return false;
  if (req.secure) return true;
  const forwardedProto = req.header('x-forwarded-proto');
  return Boolean(forwardedProto && forwardedProto.split(',')[0].trim() === 'https');
}

function isCrossOriginRequest(req?: Request): boolean {
  if (!req) return env.NODE_ENV === 'production';
  const origin = req.header('origin');
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (req.header('x-forwarded-host') || req.header('host') || '').toLowerCase();
    return Boolean(requestHost && originHost !== requestHost);
  } catch {
    return false;
  }
}

function baseCookieOptions(req?: Request) {
  const secure = isHttpsRequest(req);
  const useNone = secure && (isCrossOriginRequest(req) || env.NODE_ENV === 'production' || env.COOKIE_SECURE);
  return {
    httpOnly: true,
    secure,
    // Cross-site Vercel -> Render HTTPS requests require SameSite=None + Secure
    sameSite: (useNone ? 'none' : 'lax') as 'none' | 'lax',
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
  req?: Request
): void {
  const refreshMaxAgeMs = env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000;
  const opts = baseCookieOptions(req);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...opts,
    path: '/api/customer/auth',
    maxAge: refreshMaxAgeMs,
  });

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...opts,
    path: '/api',
    maxAge: 15 * 60 * 1000,
  });
}

export function clearAuthCookies(res: Response, req?: Request): void {
  const opts = baseCookieOptions(req);
  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...opts,
    path: '/api/customer/auth',
  });
  res.clearCookie(ACCESS_COOKIE_NAME, {
    ...opts,
    path: '/api',
  });
}
