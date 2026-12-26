import mongoose, { Schema, type Document, type Model } from 'mongoose';
import {
  OTP_CHANNEL,
  OTP_PURPOSE,
  type OtpChannel,
  type OtpPurpose,
} from '../constants/statuses.js';

export interface ICustomerOtp extends Document<mongoose.Types.ObjectId> {
  _id: mongoose.Types.ObjectId;
  customer?: mongoose.Types.ObjectId | null;
  identifier: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  otpHash: string;
  attempts: number;
  maxAttempts: number;
  provider: string;
  expiresAt: Date;
  consumedAt?: Date | null;
  createdAt: Date;
}

const customerOtpSchema = new Schema<ICustomerOtp>(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', default: null, index: true },
    identifier: { type: String, required: true, trim: true, lowercase: true },
    channel: { type: String, enum: Object.values(OTP_CHANNEL), required: true },
    purpose: { type: String, enum: Object.values(OTP_PURPOSE), required: true },
    otpHash: { type: String, required: true },
    attempts: { type: Number, default: 0, min: 0 },
    maxAttempts: { type: Number, default: 5, min: 1 },
    provider: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    consumedAt: { type: Date, default: null },
  },
  { collection: 'customerOtps', timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

customerOtpSchema.index({ identifier: 1, purpose: 1, createdAt: -1 });
customerOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const CustomerOtp: Model<ICustomerOtp> =
  (mongoose.models.CustomerOtp as Model<ICustomerOtp>) ||
  mongoose.model<ICustomerOtp>('CustomerOtp', customerOtpSchema);
