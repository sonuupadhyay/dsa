import type { NextFunction, Request, Response } from 'express';
import { OTP_PURPOSE } from '../constants/statuses.js';
import {
  changeCustomerPassword,
  getActiveSessions,
  getLoginHistory,
  loginWithPassword,
  logoutOtherSessions,
  logoutSession,
  registerCustomer,
  requestOtpForPurpose,
  resetPasswordWithOtp,
  revokeSpecificSession,
  rotateRefreshToken,
  verifyCustomerOtp,
} from '../services/auth.service.js';
import { getFullCustomerProfile } from '../services/profile.service.js';
import {
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
} from '../utils/cookies.js';

function getMeta(req: Request) {
  return {
    ipAddress: req.ip || req.socket.remoteAddress || undefined,
    userAgent: req.header('user-agent') || undefined,
    requestId: req.requestId,
  };
}

export async function registerController(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await registerCustomer(req.body, getMeta(req));
    res.status(201).json({
      success: true,
      requestId: req.requestId,
      message: 'Registration successful. Please verify your account to continue.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function loginController(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await loginWithPassword(req.body, getMeta(req));
    setAuthCookies(res, result.accessToken, result.refreshToken, req);
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Login successful.',
      data: {
        customer: result.customer,
        accessToken: result.accessToken,
        sessionId: result.sessionId,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function requestOtpController(req: Request, res: Response, next: NextFunction) {
  try {
    const dispatch = await requestOtpForPurpose(req.body);
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'OTP sent successfully.',
      data: dispatch,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtpController(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await verifyCustomerOtp(req.body, getMeta(req));
    if ('accessToken' in result && result.accessToken && result.refreshToken) {
      setAuthCookies(res, result.accessToken, result.refreshToken, req);
      res.json({
        success: true,
        requestId: req.requestId,
        message: 'OTP verified. Login successful.',
        data: {
          verified: true,
          customer: result.customer,
          accessToken: result.accessToken,
          sessionId: result.sessionId,
        },
      });
      return;
    }
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'OTP verified successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function refreshTokenController(req: Request, res: Response, next: NextFunction) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
    const result = await rotateRefreshToken(refreshToken, getMeta(req));
    setAuthCookies(res, result.accessToken, result.refreshToken, req);
    res.json({
      success: true,
      requestId: req.requestId,
      data: {
        customer: result.customer,
        accessToken: result.accessToken,
      },
    });
  } catch (err) {
    clearAuthCookies(res, req);
    next(err);
  }
}

export async function logoutController(req: Request, res: Response, next: NextFunction) {
  try {
    await logoutSession({
      sessionId: req.user?.sessionId,
      refreshToken: req.cookies?.[REFRESH_COOKIE_NAME],
      customerId: req.user?.id,
      meta: getMeta(req),
    });
    clearAuthCookies(res, req);
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function logoutAllController(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await logoutOtherSessions({
      customerId: req.user!.id,
      currentSessionId: req.user!.sessionId,
      meta: getMeta(req),
    });
    res.json({
      success: true,
      requestId: req.requestId,
      message: `Signed out from ${result.revokedCount} other device(s).`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPasswordController(req: Request, res: Response, next: NextFunction) {
  try {
    const dispatch = await requestOtpForPurpose({
      identifier: req.body.identifier,
      purpose: OTP_PURPOSE.PASSWORD_RESET,
    });
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'If an account exists, a password reset OTP has been sent.',
      data: dispatch,
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPasswordController(req: Request, res: Response, next: NextFunction) {
  try {
    await resetPasswordWithOtp(req.body, getMeta(req));
    clearAuthCookies(res, req);
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Password reset successfully. Please log in with your new password.',
    });
  } catch (err) {
    next(err);
  }
}

export async function changePasswordController(req: Request, res: Response, next: NextFunction) {
  try {
    await changeCustomerPassword(
      {
        customerId: req.user!.id,
        currentSessionId: req.user!.sessionId,
        currentPassword: req.body.currentPassword,
        newPassword: req.body.newPassword,
      },
      getMeta(req)
    );
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Password changed successfully. Other active sessions have been signed out.',
    });
  } catch (err) {
    next(err);
  }
}

export async function meController(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getFullCustomerProfile(req.user!.id);
    res.json({
      success: true,
      requestId: req.requestId,
      data: {
        customer: profile.customer,
        completionPercentage: profile.completion.percentage,
        sessionId: req.user!.sessionId,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listSessionsController(req: Request, res: Response, next: NextFunction) {
  try {
    const sessions = await getActiveSessions(req.user!.id, req.user!.sessionId);
    res.json({
      success: true,
      requestId: req.requestId,
      data: sessions,
    });
  } catch (err) {
    next(err);
  }
}

export async function revokeSessionController(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await revokeSpecificSession(req.user!.id, req.params.sessionId);
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Device session revoked.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function loginHistoryController(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = Number(req.query.limit) || 25;
    const history = await getLoginHistory(req.user!.id, limit);
    res.json({
      success: true,
      requestId: req.requestId,
      data: history,
    });
  } catch (err) {
    next(err);
  }
}
