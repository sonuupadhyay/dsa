import { z } from 'zod';
import { CONSENT_PURPOSE } from '../constants/statuses.js';

const purposeEnum = z.enum([
  CONSENT_PURPOSE.TERMS_AND_CONDITIONS,
  CONSENT_PURPOSE.PRIVACY_POLICY,
  CONSENT_PURPOSE.DATA_PROCESSING,
  CONSENT_PURPOSE.LENDER_DATA_SHARING,
  CONSENT_PURPOSE.CREDIT_BUREAU_CHECK,
  CONSENT_PURPOSE.MARKETING_COMMUNICATION,
]);

export const grantConsentSchema = z.object({
  body: z.object({
    purpose: purposeEnum,
    version: z.string().trim().max(32).optional(),
  }),
});

export const withdrawConsentSchema = z.object({
  body: z.object({
    purpose: purposeEnum,
    reason: z.string().trim().max(300).optional(),
  }),
});
