import type { NextFunction, Request, Response } from 'express';

function stripMongoOperators(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripMongoOperators);
  }
  if (value !== null && typeof value === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      cleaned[key] = stripMongoOperators(val);
    }
    return cleaned;
  }
  return value;
}

export function sanitizeMiddleware(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    req.body = stripMongoOperators(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = stripMongoOperators(req.query) as Request['query'];
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripMongoOperators(req.params) as Request['params'];
  }
  next();
}
