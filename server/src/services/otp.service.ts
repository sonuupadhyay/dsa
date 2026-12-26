import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import {
  OTP_CHANNEL,
  type OtpChannel,
  type OtpPurpose,
} from '../constants/statuses.js';
import { CustomerOtp } from '../models/CustomerOtp.js';
import { AppError } from '../utils/appError.js';
import {
  generateNumericOtp,
  maskEmail,
  maskMobile,
  sha256,
  timingSafeEqualHex,
} from '../utils/crypto.js';

export interface OtpDispatchResult {
  sent: boolean;
  channel: OtpChannel;
  maskedTarget: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
  provider: string;
  devOtp?: string;
}

function assertProviderConfigured(channel: OtpChannel): void {
  if (env.OTP_PROVIDER === 'unconfigured') {
    throw new AppError(
      503,
      'OTP_PROVIDER_NOT_CONFIGURED',
      'OTP delivery service is not configured yet. Please configure SMS/SMTP credentials.'
    );
  }
  if (env.OTP_PROVIDER === 'local_log' && env.NODE_ENV === 'production') {
    throw new AppError(
      503,
      'OTP_PROVIDER_FORBIDDEN',
      'Local log OTP provider is not allowed in production.'
    );
  }
  if (channel === OTP_CHANNEL.MOBILE && env.OTP_PROVIDER === 'webhook' && !env.SMS_WEBHOOK_URL) {
    throw new AppError(
      503,
      'SMS_PROVIDER_NOT_CONFIGURED',
      'SMS gateway webhook URL is not configured.'
    );
  }
  if (channel === OTP_CHANNEL.EMAIL && env.OTP_PROVIDER === 'smtp' && !env.SMTP_HOST) {
    throw new AppError(
      503,
      'SMTP_NOT_CONFIGURED',
      'SMTP email server is not configured.'
    );
  }
}

async function deliverOtp(
  channel: OtpChannel,
  target: string,
  otp: string,
  purpose: OtpPurpose
): Promise<string> {
  // Explicitly opt-in non-production console logger (blocked in production)
  if (env.OTP_PROVIDER === 'local_log') {
    if (env.NODE_ENV === 'development') {
      logger.info('[DEV ONLY] OTP generated for testing', {
        channel,
        target: channel === OTP_CHANNEL.MOBILE ? maskMobile(target) : maskEmail(target),
        purpose,
        devOtp: otp,
        expiresInMinutes: env.OTP_EXPIRY_MINUTES,
      });
      console.log(
        `\n[NSC DEV OTP] Purpose=${purpose} | ${channel}=${target} | CODE=${otp} (valid ${env.OTP_EXPIRY_MINUTES}m)\n`
      );
    }
    return 'local_log';
  }

  if (channel === OTP_CHANNEL.EMAIL && env.OTP_PROVIDER === 'smtp') {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ?? 587,
      secure: Boolean(env.SMTP_SECURE),
      auth:
        env.SMTP_USER && env.SMTP_PASS
          ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
          : undefined,
    });
    await transporter.sendMail({
      from: env.SMTP_FROM || 'no-reply@namahsiddham.example',
      to: target,
      subject: 'Your NSC Verification Code',
      text: `Your NSC one-time verification code is ${otp}. It expires in ${env.OTP_EXPIRY_MINUTES} minutes. Do not share this code with anyone.`,
    });
    return 'smtp';
  }

  if (channel === OTP_CHANNEL.MOBILE && env.OTP_PROVIDER === 'webhook' && env.SMS_WEBHOOK_URL) {
    const controller = new globalThis.AbortController();
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await globalThis.fetch(env.SMS_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(env.SMS_API_KEY ? { Authorization: `Bearer ${env.SMS_API_KEY}` } : {}),
        },
        body: JSON.stringify({
          to: target,
          senderId: env.SMS_SENDER_ID,
          purpose,
          message: `Your NSC verification OTP is ${otp}. Valid for ${env.OTP_EXPIRY_MINUTES} minutes. Do not share.`,
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new AppError(
          502,
          'SMS_DELIVERY_FAILED',
          'Unable to send OTP SMS right now. Please try again.'
        );
      }
      return 'webhook';
    } finally {
      clearTimeout(timer);
    }
  }

  // Fallback for cross-channel when only smtp is configured
  if (env.OTP_PROVIDER === 'smtp' && channel === OTP_CHANNEL.MOBILE) {
    throw new AppError(
      503,
      'SMS_PROVIDER_NOT_CONFIGURED',
      'SMS OTP provider is not configured. Please use email verification or configure SMS credentials.'
    );
  }

  throw new AppError(
    503,
    'OTP_PROVIDER_NOT_CONFIGURED',
    'No OTP provider is configured for the requested channel.'
  );
}

export async function issueOtp(params: {
  customerId?: string | null;
  identifier: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  bypassCooldown?: boolean;
}): Promise<OtpDispatchResult> {
  const normalized = params.identifier.trim().toLowerCase();
  assertProviderConfigured(params.channel);

  if (!params.bypassCooldown) {
    const recent = await CustomerOtp.findOne({
      identifier: normalized,
      purpose: params.purpose,
      consumedAt: null,
    }).sort({ createdAt: -1 });

    if (recent) {
      const elapsedSeconds = (Date.now() - recent.createdAt.getTime()) / 1000;
      if (elapsedSeconds < env.OTP_RESEND_COOLDOWN_SECONDS) {
        const waitSeconds = Math.ceil(env.OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds);
        throw new AppError(
          429,
          'OTP_COOLDOWN',
          `Please wait ${waitSeconds} seconds before requesting a new OTP.`,
          { retryAfterSeconds: waitSeconds }
        );
      }
    }
  }

  // Invalidate previous unconsumed OTPs for same identifier + purpose
  await CustomerOtp.updateMany(
    { identifier: normalized, purpose: params.purpose, consumedAt: null },
    { $set: { consumedAt: new Date() } }
  );

  const otp = generateNumericOtp(6);
  const expiresInSeconds = env.OTP_EXPIRY_MINUTES * 60;
  const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
  const providerUsed = await deliverOtp(params.channel, normalized, otp, params.purpose);

  await CustomerOtp.create({
    customer: params.customerId ?? null,
    identifier: normalized,
    channel: params.channel,
    purpose: params.purpose,
    otpHash: sha256(`${normalized}:${params.purpose}:${otp}`),
    attempts: 0,
    maxAttempts: env.OTP_MAX_ATTEMPTS,
    provider: providerUsed,
    expiresAt,
  });

  const isDevLocalLog = env.NODE_ENV !== 'production' && providerUsed === 'local_log';

  return {
    sent: true,
    channel: params.channel,
    maskedTarget:
      params.channel === OTP_CHANNEL.MOBILE ? maskMobile(normalized) : maskEmail(normalized),
    expiresInSeconds,
    resendAfterSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
    provider: providerUsed,
    ...(isDevLocalLog ? { devOtp: otp } : {}),
  };
}

export async function verifyOtpCode(params: {
  identifier: string;
  purpose: OtpPurpose;
  code: string;
}): Promise<{ verified: boolean; otpRecordId: string; channel: OtpChannel }> {
  const normalized = params.identifier.trim().toLowerCase();
  const record = await CustomerOtp.findOne({
    identifier: normalized,
    purpose: params.purpose,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!record) {
    throw new AppError(
      400,
      'OTP_INVALID_OR_EXPIRED',
      'Invalid or expired OTP. Please request a new code.'
    );
  }

  if (record.attempts >= record.maxAttempts) {
    record.consumedAt = new Date();
    await record.save();
    throw new AppError(
      429,
      'OTP_MAX_ATTEMPTS_EXCEEDED',
      'Maximum OTP attempts exceeded. Please request a new OTP.'
    );
  }

  const candidateHash = sha256(`${normalized}:${params.purpose}:${params.code}`);
  if (!timingSafeEqualHex(record.otpHash, candidateHash)) {
    record.attempts += 1;
    if (record.attempts >= record.maxAttempts) {
      record.consumedAt = new Date();
    }
    await record.save();
    const remaining = Math.max(0, record.maxAttempts - record.attempts);
    throw new AppError(
      400,
      'OTP_MISMATCH',
      remaining > 0
        ? `Incorrect OTP. ${remaining} attempt(s) remaining.`
        : 'Maximum OTP attempts exceeded. Please request a new OTP.'
    );
  }

  record.consumedAt = new Date();
  await record.save();

  return {
    verified: true,
    otpRecordId: record._id.toString(),
    channel: record.channel,
  };
}
