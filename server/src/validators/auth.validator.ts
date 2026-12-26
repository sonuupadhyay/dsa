import { z } from 'zod';
import { OTP_PURPOSE } from '../constants/statuses.js';

const mobileRegex = /^[6-9]\d{9}$/;
const pincodeRegex = /^\d{6}$/;

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters long.')
  .max(72, 'Password cannot exceed 72 characters.')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter.')
  .regex(/\d/, 'Password must include at least one number.')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character.');

export const registerSchema = z.object({
  body: z
    .object({
      fullName: z.string().trim().min(2, 'Full name is required.').max(120),
      mobile: z.string().trim().regex(mobileRegex, 'Enter a valid 10-digit Indian mobile number.'),
      email: z.string().trim().email('Enter a valid email address.').max(160),
      dateOfBirth: z
        .string()
        .refine((val) => !Number.isNaN(Date.parse(val)), 'Enter a valid date of birth.')
        .refine((val) => {
          const dob = new Date(val);
          const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000);
          return age >= 18 && age <= 100;
        }, 'Applicant must be at least 18 years old.'),
      city: z.string().trim().min(2, 'City is required.').max(80),
      state: z.string().trim().min(2, 'State is required.').max(80),
      pincode: z.string().trim().regex(pincodeRegex, 'Enter a valid 6-digit pincode.'),
      referralCode: z.string().trim().max(32).optional().or(z.literal('')),
      password: strongPassword,
      confirmPassword: z.string(),
      acceptTerms: z.literal(true, {
        errorMap: () => ({ message: 'You must accept the Terms & Conditions.' }),
      }),
      acceptPrivacy: z.literal(true, {
        errorMap: () => ({ message: 'You must accept the Privacy Policy.' }),
      }),
      marketingConsent: z.boolean().optional().default(false),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match.',
      path: ['confirmPassword'],
    }),
});

export const loginSchema = z.object({
  body: z.object({
    identifier: z
      .string()
      .trim()
      .min(5, 'Enter your registered email or 10-digit mobile number.'),
    password: z.string().min(1, 'Password is required.'),
  }),
});

export const requestOtpSchema = z.object({
  body: z.object({
    identifier: z
      .string()
      .trim()
      .min(5, 'Enter your registered email or 10-digit mobile number.'),
    purpose: z.enum([
      OTP_PURPOSE.MOBILE_VERIFY,
      OTP_PURPOSE.EMAIL_VERIFY,
      OTP_PURPOSE.LOGIN,
      OTP_PURPOSE.PASSWORD_RESET,
    ]),
  }),
});

export const verifyOtpSchema = z.object({
  body: z.object({
    identifier: z.string().trim().min(5, 'Identifier is required.'),
    purpose: z.enum([
      OTP_PURPOSE.MOBILE_VERIFY,
      OTP_PURPOSE.EMAIL_VERIFY,
      OTP_PURPOSE.LOGIN,
      OTP_PURPOSE.PASSWORD_RESET,
    ]),
    code: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit numeric code.'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    identifier: z.string().trim().min(5, 'Enter your registered email or mobile number.'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z
    .object({
      identifier: z.string().trim().min(5, 'Identifier is required.'),
      code: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit numeric code.'),
      newPassword: strongPassword,
      confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: 'Passwords do not match.',
      path: ['confirmPassword'],
    }),
});

export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1, 'Current password is required.'),
      newPassword: strongPassword,
      confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: 'Passwords do not match.',
      path: ['confirmPassword'],
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
      message: 'New password must be different from your current password.',
      path: ['newPassword'],
    }),
});

export const revokeSessionSchema = z.object({
  params: z.object({
    sessionId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid session ID.'),
  }),
});
