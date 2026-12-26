import type { Request, Response } from 'express';
import { getDatabaseHealth } from '../config/db.js';
import { env } from '../config/env.js';

export function healthCheck(req: Request, res: Response): void {
  const db = getDatabaseHealth();
  const healthy = db.connected;
  res.status(healthy ? 200 : 503).json({
    success: healthy,
    requestId: req.requestId,
    data: {
      service: 'nsc-customer-backend',
      company: 'Namah Siddham Corporation Private Limited',
      environment: env.NODE_ENV,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database: db,
      otpProvider: env.OTP_PROVIDER,
    },
  });
}
