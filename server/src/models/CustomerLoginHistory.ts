import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { LOGIN_EVENT, type LoginEvent } from '../constants/statuses.js';

export interface ICustomerLoginHistory extends Document {
  customer?: mongoose.Types.ObjectId | null;
  identifier?: string | null;
  event: LoginEvent;
  success: boolean;
  reason?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  deviceLabel?: string | null;
  createdAt: Date;
}

const customerLoginHistorySchema = new Schema<ICustomerLoginHistory>(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', default: null, index: true },
    identifier: { type: String, default: null, trim: true, lowercase: true },
    event: { type: String, enum: Object.values(LOGIN_EVENT), required: true },
    success: { type: Boolean, required: true },
    reason: { type: String, default: null, maxlength: 200 },
    ipAddress: { type: String, default: null, maxlength: 80 },
    userAgent: { type: String, default: null, maxlength: 300 },
    deviceLabel: { type: String, default: null, maxlength: 120 },
  },
  {
    collection: 'customerLoginHistory',
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  }
);

customerLoginHistorySchema.index({ customer: 1, createdAt: -1 });

export const CustomerLoginHistory: Model<ICustomerLoginHistory> =
  (mongoose.models.CustomerLoginHistory as Model<ICustomerLoginHistory>) ||
  mongoose.model<ICustomerLoginHistory>('CustomerLoginHistory', customerLoginHistorySchema);
