import type { NextFunction, Request, Response } from 'express';
import { Customer } from '../models/Customer.js';
import { CustomerSession } from '../models/CustomerSession.js';
import { CUSTOMER_STATUS } from '../constants/statuses.js';
import type { Role } from '../constants/roles.js';
import { AppError } from '../utils/appError.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { ACCESS_COOKIE_NAME } from '../utils/cookies.js';

export interface AuthUser {
  id: string;
  customerId: string;
  role: Role;
  sessionId: string;
  email: string;
  mobile: string;
  fullName: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    let token: string | undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else if (req.cookies?.[ACCESS_COOKIE_NAME]) {
      token = req.cookies[ACCESS_COOKIE_NAME];
    }

    if (!token) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required. Please log in.');
    }

    const payload = verifyAccessToken(token);

    const [customer, session] = await Promise.all([
      Customer.findOne({ _id: payload.sub, isDeleted: false }).select(
        'customerId role status email mobile fullName'
      ),
      CustomerSession.findOne({
        _id: payload.sid,
        customer: payload.sub,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      }).select('_id'),
    ]);

    if (!customer || !session) {
      throw new AppError(401, 'SESSION_INVALID', 'Your session has expired. Please log in again.');
    }

    if (customer.status === CUSTOMER_STATUS.SUSPENDED) {
      throw new AppError(
        403,
        'ACCOUNT_SUSPENDED',
        'Your account has been suspended. Please contact NSC support.'
      );
    }

    if (customer.status === CUSTOMER_STATUS.CLOSED) {
      throw new AppError(403, 'ACCOUNT_CLOSED', 'This account has been closed.');
    }

    req.user = {
      id: customer._id.toString(),
      customerId: customer.customerId,
      role: customer.role,
      sessionId: session._id.toString(),
      email: customer.email,
      mobile: customer.mobile,
      fullName: customer.fullName,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    next(new AppError(401, 'INVALID_TOKEN', 'Invalid or expired authentication token.'));
  }
}

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication required.'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action.'));
      return;
    }
    next();
  };
}
