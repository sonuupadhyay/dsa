import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { ALL_ROLES, ROLES, type Role } from '../constants/roles.js';
import { CUSTOMER_STATUS, type CustomerStatus } from '../constants/statuses.js';

export interface ICustomer extends Document<mongoose.Types.ObjectId> {
  _id: mongoose.Types.ObjectId;
  customerId: string;
  fullName: string;
  mobile: string;
  email: string;
  dateOfBirth: Date;
  city: string;
  state: string;
  pincode: string;
  passwordHash: string;
  role: Role;
  status: CustomerStatus;
  isMobileVerified: boolean;
  mobileVerifiedAt?: Date | null;
  isEmailVerified: boolean;
  emailVerifiedAt?: Date | null;
  referralCode: string;
  referredByCode?: string | null;
  referredByCustomer?: mongoose.Types.ObjectId | null;
  referralSource?: 'ORGANIC' | 'CUSTOMER_REFERRAL' | 'DSA' | 'AGENT' | 'ADMIN';
  dsaId?: string | null;
  agentId?: string | null;
  parentHierarchy?: string[];
  failedLoginAttempts: number;
  lockUntil?: Date | null;
  lastLoginAt?: Date | null;
  passwordChangedAt?: Date | null;
  suspendedReason?: string | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    customerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    pincode: { type: String, required: true, trim: true, match: /^\d{6}$/ },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ALL_ROLES,
      default: ROLES.CUSTOMER,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(CUSTOMER_STATUS),
      default: CUSTOMER_STATUS.PENDING_VERIFICATION,
      required: true,
      index: true,
    },
    isMobileVerified: { type: Boolean, default: false },
    mobileVerifiedAt: { type: Date, default: null },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifiedAt: { type: Date, default: null },
    referralCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    referredByCode: { type: String, default: null, trim: true, uppercase: true },
    referredByCustomer: { type: Schema.Types.ObjectId, ref: 'Customer', default: null },
    referralSource: {
      type: String,
      enum: ['ORGANIC', 'CUSTOMER_REFERRAL', 'DSA', 'AGENT', 'ADMIN'],
      default: 'ORGANIC',
    },
    dsaId: { type: String, default: null, index: true },
    agentId: { type: String, default: null, index: true },
    parentHierarchy: { type: [String], default: [] },
    failedLoginAttempts: { type: Number, default: 0, min: 0 },
    lockUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    passwordChangedAt: { type: Date, default: null },
    suspendedReason: { type: String, default: null },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  {
    collection: 'customers',
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

customerSchema.index({ createdAt: -1 });
customerSchema.index({ city: 1, state: 1 });

export const Customer: Model<ICustomer> =
  (mongoose.models.Customer as Model<ICustomer>) ||
  mongoose.model<ICustomer>('Customer', customerSchema);
