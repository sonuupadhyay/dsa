import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../utils/appError.js';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    requestId: req.requestId,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found.`,
    },
  });
}

export function errorHandler(
  err: Error & { code?: number | string; keyPattern?: Record<string, number> },
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      requestId: req.requestId,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  // Mongo duplicate key error
  if (err.code === 11000 && err.keyPattern) {
    const field = Object.keys(err.keyPattern)[0] || 'field';
    res.status(409).json({
      success: false,
      requestId: req.requestId,
      error: {
        code: 'DUPLICATE_ENTRY',
        message: `An account with this ${field} already exists.`,
      },
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({
      path: e.path,
      message: e.message,
    }));
    res.status(400).json({
      success: false,
      requestId: req.requestId,
      error: {
        code: 'DATABASE_VALIDATION_ERROR',
        message: 'Invalid data submitted.',
        details,
      },
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      requestId: req.requestId,
      error: {
        code: 'INVALID_IDENTIFIER',
        message: 'The provided identifier format is invalid.',
      },
    });
    return;
  }

  logger.error('Unhandled server error', {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl,
    error: err.message,
    ...(env.NODE_ENV !== 'production' ? { stack: err.stack } : {}),
  });

  res.status(500).json({
    success: false,
    requestId: req.requestId,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong on our end. Please try again later.',
    },
  });
}
