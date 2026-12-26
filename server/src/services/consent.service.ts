import { env } from '../config/env.js';
import {
  CONSENT_PURPOSE,
  OPTIONAL_CONSENT_PURPOSES,
  type ConsentPurpose,
} from '../constants/statuses.js';
import { CustomerConsent } from '../models/CustomerConsent.js';
import { AppError } from '../utils/appError.js';

export function getConsentVersion(purpose: ConsentPurpose): string {
  switch (purpose) {
    case CONSENT_PURPOSE.TERMS_AND_CONDITIONS:
      return env.TERMS_VERSION;
    case CONSENT_PURPOSE.PRIVACY_POLICY:
    case CONSENT_PURPOSE.DATA_PROCESSING:
      return env.PRIVACY_VERSION;
    case CONSENT_PURPOSE.MARKETING_COMMUNICATION:
      return env.MARKETING_CONSENT_VERSION;
    default:
      return env.DATA_SHARING_CONSENT_VERSION;
  }
}

export async function recordConsent(params: {
  customerId: string;
  purpose: ConsentPurpose;
  status: 'GRANTED' | 'WITHDRAWN';
  version?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const version = params.version ?? getConsentVersion(params.purpose);
  const now = new Date();
  return CustomerConsent.create({
    customer: params.customerId,
    purpose: params.purpose,
    version,
    status: params.status,
    grantedAt: params.status === 'GRANTED' ? now : null,
    withdrawnAt: params.status === 'WITHDRAWN' ? now : null,
    ipAddress: params.ipAddress ?? null,
    userAgent: params.userAgent ? params.userAgent.slice(0, 300) : null,
    metadata: params.metadata ?? {},
  });
}

export async function listCustomerConsents(customerId: string) {
  const history = await CustomerConsent.find({ customer: customerId })
    .sort({ createdAt: -1 })
    .lean();

  const currentByPurpose: Record<string, (typeof history)[number]> = {};
  for (const entry of history) {
    if (!currentByPurpose[entry.purpose]) {
      currentByPurpose[entry.purpose] = entry;
    }
  }

  const summary = Object.values(CONSENT_PURPOSE).map((purpose) => {
    const latest = currentByPurpose[purpose];
    return {
      purpose,
      optional: OPTIONAL_CONSENT_PURPOSES.has(purpose),
      currentStatus: latest?.status ?? 'NOT_RECORDED',
      version: latest?.version ?? getConsentVersion(purpose),
      updatedAt: latest?.createdAt ?? null,
    };
  });

  return { summary, history };
}

export async function withdrawCustomerConsent(params: {
  customerId: string;
  purpose: ConsentPurpose;
  reason?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  if (!OPTIONAL_CONSENT_PURPOSES.has(params.purpose)) {
    throw new AppError(
      400,
      'REQUIRED_CONSENT_CANNOT_WITHDRAW',
      'Mandatory account consent cannot be withdrawn while the account remains active. You may submit an account closure request instead.'
    );
  }
  return recordConsent({
    customerId: params.customerId,
    purpose: params.purpose,
    status: 'WITHDRAWN',
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
    metadata: params.reason ? { reason: params.reason } : {},
  });
}
