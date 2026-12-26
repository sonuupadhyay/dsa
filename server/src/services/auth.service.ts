import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { ROLES } from '../constants/roles.js';
import {
  ADDRESS_TYPE,
  CONSENT_PURPOSE,
  CUSTOMER_STATUS,
  LOGIN_EVENT,
  OTP_CHANNEL,
  OTP_PURPOSE,
  type LoginEvent,
} from '../constants/statuses.js';
import { Customer, type ICustomer } from '../models/Customer.js';
import { CustomerAddress } from '../models/CustomerAddress.js';
import { CustomerLoginHistory } from '../models/CustomerLoginHistory.js';
import { CustomerProfile } from '../models/CustomerProfile.js';
import { CustomerSession } from '../models/CustomerSession.js';
import { AppError } from '../utils/appError.js';
import {
  comparePassword,
  generateOpaqueToken,
  hashPassword,
  sha256,
} from '../utils/crypto.js';
import { signAccessToken } from '../utils/jwt.js';
import { recordAudit } from './audit.service.js';
import { recordConsent } from './consent.service.js';
import { issueOtp, verifyOtpCode } from './otp.service.js';
import { generateCustomerId, generateReferralCode } from './sequence.service.js';

export interface RequestMeta {
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
}

function deriveDeviceLabel(userAgent?: string): string {
  if (!userAgent) return 'Unknown Device';
  const ua = userAgent.toLowerCase();
  const os = ua.includes('windows')
    ? 'Windows'
    : ua.includes('android')
      ? 'Android'
      : ua.includes('iphone') || ua.includes('ipad')
        ? 'iOS'
        : ua.includes('mac os')
          ? 'macOS'
          : ua.includes('linux')
            ? 'Linux'
            : 'Device';
  const browser = ua.includes('edg/')
    ? 'Edge'
    : ua.includes('chrome/')
      ? 'Chrome'
      : ua.includes('firefox/')
        ? 'Firefox'
        : ua.includes('safari/')
          ? 'Safari'
          : 'Browser';
  return `${browser} on ${os}`;
}

function toSafeCustomer(customer: ICustomer) {
  return {
    id: customer._id.toString(),
    customerId: customer.customerId,
    fullName: customer.fullName,
    mobile: customer.mobile,
    email: customer.email,
    dateOfBirth: customer.dateOfBirth,
    city: customer.city,
    state: customer.state,
    pincode: customer.pincode,
    role: customer.role,
    status: customer.status,
    isMobileVerified: customer.isMobileVerified,
    isEmailVerified: customer.isEmailVerified,
    referralCode: customer.referralCode,
    lastLoginAt: customer.lastLoginAt,
    createdAt: customer.createdAt,
  };
}

async function logLoginEvent(params: {
  customerId?: string | null;
  identifier?: string | null;
  event: LoginEvent;
  success: boolean;
  reason?: string;
  meta: RequestMeta;
}) {
  await CustomerLoginHistory.create({
    customer: params.customerId ?? null,
    identifier: params.identifier ?? null,
    event: params.event,
    success: params.success,
    reason: params.reason ?? null,
    ipAddress: params.meta.ipAddress ?? null,
    userAgent: params.meta.userAgent ? params.meta.userAgent.slice(0, 300) : null,
    deviceLabel: deriveDeviceLabel(params.meta.userAgent),
  });
}

async function createSessionAndTokens(customer: ICustomer, meta: RequestMeta) {
  const refreshToken = generateOpaqueToken(48);
  const tokenFamily = crypto.randomUUID();
  const expiresAt = new Date(
    Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
  );

  const session = await CustomerSession.create({
    customer: customer._id,
    tokenFamily,
    refreshTokenHash: sha256(refreshToken),
    deviceLabel: deriveDeviceLabel(meta.userAgent),
    userAgent: meta.userAgent ? meta.userAgent.slice(0, 300) : null,
    ipAddress: meta.ipAddress ?? null,
    expiresAt,
  });

  const accessToken = signAccessToken({
    sub: customer._id.toString(),
    customerId: customer.customerId,
    role: customer.role,
    sid: session._id.toString(),
  });

  return { accessToken, refreshToken, sessionId: session._id.toString() };
}

function assertAccountAccessible(customer: ICustomer): void {
  if (customer.status === CUSTOMER_STATUS.SUSPENDED) {
    throw new AppError(
      403,
      'ACCOUNT_SUSPENDED',
      'Your account is suspended. Please contact NSC support for assistance.'
    );
  }
  if (customer.status === CUSTOMER_STATUS.CLOSED) {
    throw new AppError(403, 'ACCOUNT_CLOSED', 'This account has been closed.');
  }
}

export async function registerCustomer(
  input: {
    fullName: string;
    mobile: string;
    email: string;
    dateOfBirth: string;
    city: string;
    state: string;
    pincode: string;
    referralCode?: string;
    password: string;
    acceptTerms: boolean;
    acceptPrivacy: boolean;
    marketingConsent?: boolean;
  },
  meta: RequestMeta
) {
  const email = input.email.trim().toLowerCase();
  const mobile = input.mobile.trim();

  const existing = await Customer.findOne({
    $or: [{ email }, { mobile }],
    isDeleted: false,
  }).select('email mobile');

  if (existing) {
    const field = existing.mobile === mobile ? 'mobile number' : 'email address';
    throw new AppError(
      409,
      'ACCOUNT_EXISTS',
      `An account with this ${field} is already registered. Please log in instead.`
    );
  }

  let referredByCustomer: ICustomer | null = null;
  let referralSource: ICustomer['referralSource'] = 'ORGANIC';
  let normalizedRefCode: string | null = null;

  if (input.referralCode?.trim()) {
    normalizedRefCode = input.referralCode.trim().toUpperCase();
    referredByCustomer = await Customer.findOne({
      referralCode: normalizedRefCode,
      isDeleted: false,
    });
    referralSource = referredByCustomer ? 'CUSTOMER_REFERRAL' : 'DSA';
  }

  const customerId = await generateCustomerId();
  const ownReferralCode = await generateReferralCode(customerId);
  const passwordHash = await hashPassword(input.password);

  const customer = await Customer.create({
    customerId,
    fullName: input.fullName.trim(),
    mobile,
    email,
    dateOfBirth: new Date(input.dateOfBirth),
    city: input.city.trim(),
    state: input.state.trim(),
    pincode: input.pincode.trim(),
    passwordHash,
    role: ROLES.CUSTOMER,
    status: CUSTOMER_STATUS.PENDING_VERIFICATION,
    referralCode: ownReferralCode,
    referredByCode: normalizedRefCode,
    referredByCustomer: referredByCustomer?._id ?? null,
    referralSource,
  });

  // Seed initial profile and current address from registration details
  await Promise.all([
    CustomerProfile.create({ customer: customer._id }),
    CustomerAddress.create({
      customer: customer._id,
      type: ADDRESS_TYPE.CURRENT,
      addressLine1: '',
      city: input.city.trim(),
      state: input.state.trim(),
      pincode: input.pincode.trim(),
    }),
    recordConsent({
      customerId: customer._id.toString(),
      purpose: CONSENT_PURPOSE.TERMS_AND_CONDITIONS,
      status: 'GRANTED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    }),
    recordConsent({
      customerId: customer._id.toString(),
      purpose: CONSENT_PURPOSE.PRIVACY_POLICY,
      status: 'GRANTED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    }),
    recordConsent({
      customerId: customer._id.toString(),
      purpose: CONSENT_PURPOSE.DATA_PROCESSING,
      status: 'GRANTED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    }),
  ]);

  if (input.marketingConsent) {
    await recordConsent({
      customerId: customer._id.toString(),
      purpose: CONSENT_PURPOSE.MARKETING_COMMUNICATION,
      status: 'GRANTED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }

  // Attempt OTP dispatch gracefully so registration is never blocked if provider isn't wired yet
  let otpDispatch = null;
  let otpError: string | null = null;
  try {
    const channel = env.OTP_PROVIDER === 'smtp' ? OTP_CHANNEL.EMAIL : OTP_CHANNEL.MOBILE;
    otpDispatch = await issueOtp({
      customerId: customer._id.toString(),
      identifier: channel === OTP_CHANNEL.EMAIL ? email : mobile,
      channel,
      purpose: channel === OTP_CHANNEL.EMAIL ? OTP_PURPOSE.EMAIL_VERIFY : OTP_PURPOSE.MOBILE_VERIFY,
      bypassCooldown: true,
    });
  } catch (err) {
    otpError = err instanceof Error ? err.message : 'OTP provider is not configured.';
  }

  await logLoginEvent({
    customerId: customer._id.toString(),
    identifier: email,
    event: LOGIN_EVENT.REGISTER,
    success: true,
    meta,
  });

  await recordAudit({
    actorId: customer._id.toString(),
    actorRole: ROLES.CUSTOMER,
    action: 'CUSTOMER_REGISTERED',
    resourceType: 'Customer',
    resourceId: customer.customerId,
    requestId: meta.requestId,
    ipAddress: meta.ipAddress,
    metadata: { referralSource, hasReferralCode: Boolean(normalizedRefCode) },
  });

  return {
    customer: toSafeCustomer(customer),
    otpDispatch,
    otpError,
  };
}

export async function loginWithPassword(
  input: { identifier: string; password: string },
  meta: RequestMeta
) {
  const identifier = input.identifier.trim().toLowerCase();
  const isMobile = /^[6-9]\d{9}$/.test(identifier);

  const customer = await Customer.findOne({
    [isMobile ? 'mobile' : 'email']: identifier,
    isDeleted: false,
  }).select('+passwordHash');

  if (!customer) {
    await logLoginEvent({
      identifier,
      event: LOGIN_EVENT.LOGIN_PASSWORD_FAILED,
      success: false,
      reason: 'ACCOUNT_NOT_FOUND',
      meta,
    });
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email/mobile or password.');
  }

  assertAccountAccessible(customer);

  if (customer.lockUntil && customer.lockUntil.getTime() > Date.now()) {
    const minsLeft = Math.ceil((customer.lockUntil.getTime() - Date.now()) / 60000);
    throw new AppError(
      423,
      'ACCOUNT_LOCKED',
      `Too many failed login attempts. Try again in ${minsLeft} minute(s).`
    );
  }

  const matched = await comparePassword(input.password, customer.passwordHash);
  if (!matched) {
    customer.failedLoginAttempts += 1;
    let locked = false;
    if (customer.failedLoginAttempts >= env.MAX_LOGIN_ATTEMPTS) {
      customer.lockUntil = new Date(Date.now() + env.LOGIN_LOCK_MINUTES * 60 * 1000);
      locked = true;
    }
    await customer.save();

    await logLoginEvent({
      customerId: customer._id.toString(),
      identifier,
      event: locked ? LOGIN_EVENT.ACCOUNT_LOCKED : LOGIN_EVENT.LOGIN_PASSWORD_FAILED,
      success: false,
      reason: locked ? 'MAX_ATTEMPTS_LOCK' : 'INVALID_PASSWORD',
      meta,
    });

    throw new AppError(
      locked ? 423 : 401,
      locked ? 'ACCOUNT_LOCKED' : 'INVALID_CREDENTIALS',
      locked
        ? `Account temporarily locked for ${env.LOGIN_LOCK_MINUTES} minutes due to repeated failed logins.`
        : 'Invalid email/mobile or password.'
    );
  }

  customer.failedLoginAttempts = 0;
  customer.lockUntil = null;
  customer.lastLoginAt = new Date();
  await customer.save();

  const tokens = await createSessionAndTokens(customer, meta);

  await logLoginEvent({
    customerId: customer._id.toString(),
    identifier,
    event: LOGIN_EVENT.LOGIN_PASSWORD_SUCCESS,
    success: true,
    meta,
  });

  return {
    customer: toSafeCustomer(customer),
    ...tokens,
  };
}

export async function requestOtpForPurpose(input: {
  identifier: string;
  purpose: 'MOBILE_VERIFY' | 'EMAIL_VERIFY' | 'LOGIN' | 'PASSWORD_RESET';
}) {
  const identifier = input.identifier.trim().toLowerCase();
  const isMobile = /^[6-9]\d{9}$/.test(identifier);
  const channel = isMobile ? OTP_CHANNEL.MOBILE : OTP_CHANNEL.EMAIL;

  const customer = await Customer.findOne({
    [isMobile ? 'mobile' : 'email']: identifier,
    isDeleted: false,
  });

  if (!customer) {
    // Prevent account enumeration for LOGIN / PASSWORD_RESET when provider is configured
    if (input.purpose === OTP_PURPOSE.PASSWORD_RESET) {
      return {
        sent: true,
        channel,
        maskedTarget: identifier,
        expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
        resendAfterSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
        provider: env.OTP_PROVIDER,
      };
    }
    throw new AppError(404, 'ACCOUNT_NOT_FOUND', 'No account found with this email or mobile number.');
  }

  assertAccountAccessible(customer);

  return issueOtp({
    customerId: customer._id.toString(),
    identifier,
    channel,
    purpose: input.purpose,
  });
}

export async function verifyCustomerOtp(
  input: {
    identifier: string;
    purpose: 'MOBILE_VERIFY' | 'EMAIL_VERIFY' | 'LOGIN' | 'PASSWORD_RESET';
    code: string;
  },
  meta: RequestMeta
) {
  const identifier = input.identifier.trim().toLowerCase();
  const isMobile = /^[6-9]\d{9}$/.test(identifier);

  const verification = await verifyOtpCode({
    identifier,
    purpose: input.purpose,
    code: input.code,
  });

  const customer = await Customer.findOne({
    [isMobile ? 'mobile' : 'email']: identifier,
    isDeleted: false,
  });

  if (!customer) {
    throw new AppError(404, 'ACCOUNT_NOT_FOUND', 'Account not found.');
  }

  assertAccountAccessible(customer);

  if (input.purpose === OTP_PURPOSE.MOBILE_VERIFY) {
    customer.isMobileVerified = true;
    customer.mobileVerifiedAt = new Date();
    if (customer.status === CUSTOMER_STATUS.PENDING_VERIFICATION) {
      customer.status = CUSTOMER_STATUS.ACTIVE;
    }
    customer.lastLoginAt = new Date();
    await customer.save();

    const tokens = await createSessionAndTokens(customer, meta);
    await logLoginEvent({
      customerId: customer._id.toString(),
      identifier,
      event: LOGIN_EVENT.LOGIN_OTP_SUCCESS,
      success: true,
      reason: 'AUTO_LOGIN_AFTER_MOBILE_VERIFY',
      meta,
    });
    return { verified: true, customer: toSafeCustomer(customer), ...tokens };
  }

  if (input.purpose === OTP_PURPOSE.EMAIL_VERIFY) {
    customer.isEmailVerified = true;
    customer.emailVerifiedAt = new Date();
    if (customer.status === CUSTOMER_STATUS.PENDING_VERIFICATION) {
      customer.status = CUSTOMER_STATUS.ACTIVE;
    }
    customer.lastLoginAt = new Date();
    await customer.save();

    const tokens = await createSessionAndTokens(customer, meta);
    await logLoginEvent({
      customerId: customer._id.toString(),
      identifier,
      event: LOGIN_EVENT.LOGIN_OTP_SUCCESS,
      success: true,
      reason: 'AUTO_LOGIN_AFTER_EMAIL_VERIFY',
      meta,
    });
    return { verified: true, customer: toSafeCustomer(customer), ...tokens };
  }

  if (input.purpose === OTP_PURPOSE.LOGIN) {
    if (verification.channel === OTP_CHANNEL.MOBILE && !customer.isMobileVerified) {
      customer.isMobileVerified = true;
      customer.mobileVerifiedAt = new Date();
    } else if (verification.channel === OTP_CHANNEL.EMAIL && !customer.isEmailVerified) {
      customer.isEmailVerified = true;
      customer.emailVerifiedAt = new Date();
    }
    if (customer.status === CUSTOMER_STATUS.PENDING_VERIFICATION) {
      customer.status = CUSTOMER_STATUS.ACTIVE;
    }
    customer.failedLoginAttempts = 0;
    customer.lockUntil = null;
    customer.lastLoginAt = new Date();
    await customer.save();

    const tokens = await createSessionAndTokens(customer, meta);
    await logLoginEvent({
      customerId: customer._id.toString(),
      identifier,
      event: LOGIN_EVENT.LOGIN_OTP_SUCCESS,
      success: true,
      meta,
    });
    return { verified: true, customer: toSafeCustomer(customer), ...tokens };
  }

  return { verified: true };
}

export async function rotateRefreshToken(refreshToken: string, meta: RequestMeta) {
  if (!refreshToken) {
    throw new AppError(401, 'REFRESH_TOKEN_MISSING', 'Refresh token is missing.');
  }

  const tokenHash = sha256(refreshToken);
  const session = await CustomerSession.findOne({ refreshTokenHash: tokenHash });

  if (!session) {
    // Check reuse detection: was this token previously rotated inside an active family?
    const reused = await CustomerSession.findOne({ previousTokenHash: tokenHash });
    if (reused) {
      await CustomerSession.updateMany(
        { tokenFamily: reused.tokenFamily, revokedAt: null },
        { $set: { revokedAt: new Date(), revokedReason: 'TOKEN_REUSE_DETECTED' } }
      );
      await logLoginEvent({
        customerId: reused.customer.toString(),
        event: LOGIN_EVENT.TOKEN_REUSE_DETECTED,
        success: false,
        reason: 'REFRESH_TOKEN_REUSED',
        meta,
      });
    }
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Session expired. Please log in again.');
  }

  if (session.revokedAt || session.expiresAt.getTime() <= Date.now()) {
    throw new AppError(401, 'SESSION_REVOKED', 'Session is no longer active. Please log in again.');
  }

  const customer = await Customer.findOne({ _id: session.customer, isDeleted: false });
  if (!customer) {
    throw new AppError(401, 'ACCOUNT_NOT_FOUND', 'Account not found.');
  }
  assertAccountAccessible(customer);

  const newRefreshToken = generateOpaqueToken(48);
  session.previousTokenHash = tokenHash;
  session.refreshTokenHash = sha256(newRefreshToken);
  session.lastUsedAt = new Date();
  session.expiresAt = new Date(
    Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
  );
  await session.save();

  const accessToken = signAccessToken({
    sub: customer._id.toString(),
    customerId: customer.customerId,
    role: customer.role,
    sid: session._id.toString(),
  });

  return {
    customer: toSafeCustomer(customer),
    accessToken,
    refreshToken: newRefreshToken,
  };
}

export async function logoutSession(params: {
  sessionId?: string;
  refreshToken?: string;
  customerId?: string;
  meta: RequestMeta;
}) {
  let session = null;
  if (params.sessionId) {
    session = await CustomerSession.findById(params.sessionId);
  } else if (params.refreshToken) {
    session = await CustomerSession.findOne({ refreshTokenHash: sha256(params.refreshToken) });
  }

  if (session && !session.revokedAt) {
    session.revokedAt = new Date();
    session.revokedReason = 'USER_LOGOUT';
    await session.save();

    await logLoginEvent({
      customerId: session.customer.toString(),
      event: LOGIN_EVENT.LOGOUT,
      success: true,
      meta: params.meta,
    });
  }
}

export async function logoutOtherSessions(params: {
  customerId: string;
  currentSessionId: string;
  meta: RequestMeta;
}) {
  const result = await CustomerSession.updateMany(
    {
      customer: params.customerId,
      _id: { $ne: params.currentSessionId },
      revokedAt: null,
    },
    { $set: { revokedAt: new Date(), revokedReason: 'USER_LOGOUT_OTHER_DEVICES' } }
  );

  await logLoginEvent({
    customerId: params.customerId,
    event: LOGIN_EVENT.LOGOUT_ALL,
    success: true,
    reason: `Revoked ${result.modifiedCount} session(s)`,
    meta: params.meta,
  });

  return { revokedCount: result.modifiedCount };
}

export async function resetPasswordWithOtp(
  input: { identifier: string; code: string; newPassword: string },
  meta: RequestMeta
) {
  const identifier = input.identifier.trim().toLowerCase();
  const isMobile = /^[6-9]\d{9}$/.test(identifier);

  await verifyOtpCode({
    identifier,
    purpose: OTP_PURPOSE.PASSWORD_RESET,
    code: input.code,
  });

  const customer = await Customer.findOne({
    [isMobile ? 'mobile' : 'email']: identifier,
    isDeleted: false,
  });

  if (!customer) {
    throw new AppError(404, 'ACCOUNT_NOT_FOUND', 'Account not found.');
  }

  customer.passwordHash = await hashPassword(input.newPassword);
  customer.passwordChangedAt = new Date();
  customer.failedLoginAttempts = 0;
  customer.lockUntil = null;
  await customer.save();

  // Revoke all active sessions after password reset
  await CustomerSession.updateMany(
    { customer: customer._id, revokedAt: null },
    { $set: { revokedAt: new Date(), revokedReason: 'PASSWORD_RESET' } }
  );

  await logLoginEvent({
    customerId: customer._id.toString(),
    identifier,
    event: LOGIN_EVENT.PASSWORD_RESET_SUCCESS,
    success: true,
    meta,
  });

  return { reset: true };
}

export async function changeCustomerPassword(
  params: {
    customerId: string;
    currentSessionId: string;
    currentPassword: string;
    newPassword: string;
  },
  meta: RequestMeta
) {
  const customer = await Customer.findOne({
    _id: params.customerId,
    isDeleted: false,
  }).select('+passwordHash');

  if (!customer) {
    throw new AppError(404, 'ACCOUNT_NOT_FOUND', 'Account not found.');
  }

  const matched = await comparePassword(params.currentPassword, customer.passwordHash);
  if (!matched) {
    throw new AppError(400, 'INCORRECT_PASSWORD', 'Current password is incorrect.');
  }

  customer.passwordHash = await hashPassword(params.newPassword);
  customer.passwordChangedAt = new Date();
  await customer.save();

  await CustomerSession.updateMany(
    { customer: customer._id, _id: { $ne: params.currentSessionId }, revokedAt: null },
    { $set: { revokedAt: new Date(), revokedReason: 'PASSWORD_CHANGED' } }
  );

  await logLoginEvent({
    customerId: customer._id.toString(),
    identifier: customer.email,
    event: LOGIN_EVENT.PASSWORD_CHANGED,
    success: true,
    meta,
  });

  return { changed: true };
}

export async function getActiveSessions(customerId: string, currentSessionId: string) {
  const sessions = await CustomerSession.find({
    customer: customerId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ lastUsedAt: -1 })
    .select('deviceLabel ipAddress lastUsedAt createdAt expiresAt')
    .lean();

  return sessions.map((s) => ({
    id: s._id.toString(),
    deviceLabel: s.deviceLabel,
    ipAddress: s.ipAddress,
    lastUsedAt: s.lastUsedAt,
    createdAt: s.createdAt,
    expiresAt: s.expiresAt,
    isCurrent: s._id.toString() === currentSessionId,
  }));
}

export async function revokeSpecificSession(customerId: string, sessionId: string) {
  const session = await CustomerSession.findOne({
    _id: sessionId,
    customer: customerId,
    revokedAt: null,
  });
  if (!session) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Active session not found.');
  }
  session.revokedAt = new Date();
  session.revokedReason = 'USER_REVOKED_SESSION';
  await session.save();
  return { revoked: true };
}

export async function getLoginHistory(customerId: string, limit = 25) {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  return CustomerLoginHistory.find({ customer: customerId })
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .select('event success reason ipAddress deviceLabel createdAt')
    .lean();
}
