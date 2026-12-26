import type { NextFunction, Request, Response } from 'express';
import {
  listCustomerConsents,
  recordConsent,
  withdrawCustomerConsent,
} from '../services/consent.service.js';

export async function listConsentsController(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await listCustomerConsents(req.user!.id);
    res.json({ success: true, requestId: req.requestId, data });
  } catch (err) {
    next(err);
  }
}

export async function grantConsentController(req: Request, res: Response, next: NextFunction) {
  try {
    const record = await recordConsent({
      customerId: req.user!.id,
      purpose: req.body.purpose,
      version: req.body.version,
      status: 'GRANTED',
      ipAddress: req.ip || req.socket.remoteAddress || null,
      userAgent: req.header('user-agent') || null,
    });
    res.status(201).json({
      success: true,
      requestId: req.requestId,
      message: 'Consent preference recorded.',
      data: record,
    });
  } catch (err) {
    next(err);
  }
}

export async function withdrawConsentController(req: Request, res: Response, next: NextFunction) {
  try {
    const record = await withdrawCustomerConsent({
      customerId: req.user!.id,
      purpose: req.body.purpose,
      reason: req.body.reason,
      ipAddress: req.ip || req.socket.remoteAddress || null,
      userAgent: req.header('user-agent') || null,
    });
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Consent withdrawn successfully.',
      data: record,
    });
  } catch (err) {
    next(err);
  }
}
