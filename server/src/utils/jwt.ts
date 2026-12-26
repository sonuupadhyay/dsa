import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { Role } from '../constants/roles.js';

export interface AccessTokenPayload {
  sub: string;
  customerId: string;
  role: Role;
  sid: string;
  type: 'access';
}

export function signAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string {
  const options: SignOptions = {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    issuer: 'nsc-platform',
    audience: 'nsc-customer-portal',
  };
  return jwt.sign({ ...payload, type: 'access' }, env.JWT_ACCESS_SECRET, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    issuer: 'nsc-platform',
    audience: 'nsc-customer-portal',
  }) as AccessTokenPayload;
  if (decoded.type !== 'access' || !decoded.sub || !decoded.sid) {
    throw new Error('Invalid access token payload');
  }
  return decoded;
}
