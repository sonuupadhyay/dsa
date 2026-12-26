import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ICustomerSession extends Document<mongoose.Types.ObjectId> {
  _id: mongoose.Types.ObjectId;
  customer: mongoose.Types.ObjectId;
  tokenFamily: string;
  refreshTokenHash: string;
  previousTokenHash?: string | null;
  deviceLabel: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  lastUsedAt: Date;
  expiresAt: Date;
  revokedAt?: Date | null;
  revokedReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const customerSessionSchema = new Schema<ICustomerSession>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true,
    },
    tokenFamily: { type: String, required: true, index: true },
    refreshTokenHash: { type: String, required: true, unique: true },
    previousTokenHash: { type: String, default: null, index: true },
    deviceLabel: { type: String, default: 'Unknown Device', maxlength: 120 },
    userAgent: { type: String, default: null, maxlength: 300 },
    ipAddress: { type: String, default: null, maxlength: 80 },
    lastUsedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    revokedReason: { type: String, default: null, maxlength: 120 },
  },
  { collection: 'customerSessions', timestamps: true, versionKey: false }
);

// TTL cleanup 7 days after expiry so reuse-detection remains effective inside active window
customerSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 604800 });

export const CustomerSession: Model<ICustomerSession> =
  (mongoose.models.CustomerSession as Model<ICustomerSession>) ||
  mongoose.model<ICustomerSession>('CustomerSession', customerSessionSchema);
