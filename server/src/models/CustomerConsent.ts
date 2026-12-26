import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { CONSENT_PURPOSE, type ConsentPurpose } from '../constants/statuses.js';

export interface ICustomerConsent extends Document {
  customer: mongoose.Types.ObjectId;
  purpose: ConsentPurpose;
  version: string;
  status: 'GRANTED' | 'WITHDRAWN';
  grantedAt?: Date | null;
  withdrawnAt?: Date | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const customerConsentSchema = new Schema<ICustomerConsent>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: Object.values(CONSENT_PURPOSE),
      required: true,
    },
    version: { type: String, required: true, trim: true, maxlength: 32 },
    status: {
      type: String,
      enum: ['GRANTED', 'WITHDRAWN'],
      required: true,
    },
    grantedAt: { type: Date, default: null },
    withdrawnAt: { type: Date, default: null },
    ipAddress: { type: String, default: null },
    userAgent: { type: String, default: null, maxlength: 300 },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { collection: 'customerConsents', timestamps: true, versionKey: false }
);

customerConsentSchema.index({ customer: 1, purpose: 1, createdAt: -1 });

export const CustomerConsent: Model<ICustomerConsent> =
  (mongoose.models.CustomerConsent as Model<ICustomerConsent>) ||
  mongoose.model<ICustomerConsent>('CustomerConsent', customerConsentSchema);
