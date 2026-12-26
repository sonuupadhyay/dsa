import { Router } from 'express';
import {
  changePasswordController,
  forgotPasswordController,
  listSessionsController,
  loginController,
  loginHistoryController,
  logoutAllController,
  logoutController,
  meController,
  refreshTokenController,
  registerController,
  requestOtpController,
  resetPasswordController,
  revokeSessionController,
  verifyOtpController,
} from '../controllers/auth.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../constants/roles.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  requestOtpSchema,
  resetPasswordSchema,
  revokeSessionSchema,
  verifyOtpSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), registerController);
router.post('/login', authLimiter, validate(loginSchema), loginController);
router.post('/request-otp', otpLimiter, validate(requestOtpSchema), requestOtpController);
router.post('/verify-otp', otpLimiter, validate(verifyOtpSchema), verifyOtpController);
router.post('/refresh-token', authLimiter, refreshTokenController);
router.post('/logout', logoutController);
router.post(
  '/forgot-password',
  otpLimiter,
  validate(forgotPasswordSchema),
  forgotPasswordController
);
router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  resetPasswordController
);

// Authenticated routes (strict RBAC: CUSTOMER derived from session)
router.use(authenticate, authorize(ROLES.CUSTOMER));

router.get('/me', meController);
router.post('/logout-all', logoutAllController);
router.post('/change-password', validate(changePasswordSchema), changePasswordController);
router.get('/sessions', listSessionsController);
router.delete(
  '/sessions/:sessionId',
  validate(revokeSessionSchema),
  revokeSessionController
);
router.get('/login-history', loginHistoryController);

export default router;
