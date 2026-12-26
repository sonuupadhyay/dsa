import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ICustomerProfile extends Document {
  customer: mongoose.Types.ObjectId;
  fatherOrSpouseName?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY' | null;
  maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED' | null;
  profilePhotoKey?: string | null;
  completionPercentage: number;
  sensitiveChangePending: boolean;
  pendingSensitiveFields: string[];
  createdAt: Date;
  updatedAt: Date;
}

const customerProfileSchema = new Schema<ICustomerProfile>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      unique: true,
    },
    fatherOrSpouseName: { type: String, trim: true, maxlength: 120, default: null },
    gender: {
      type: String,
      enum: ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY', null],
      default: null,
    },
    maritalStatus: {
      type: String,
      enum: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED', null],
      default: null,
    },
    profilePhotoKey: { type: String, default: null },
    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
    sensitiveChangePending: { type: Boolean, default: false },
    pendingSensitiveFields: { type: [String], default: [] },
  },
  { collection: 'customerProfiles', timestamps: true, versionKey: false }
);

export const CustomerProfile: Model<ICustomerProfile> =
  (mongoose.models.CustomerProfile as Model<ICustomerProfile>) ||
  mongoose.model<ICustomerProfile>('CustomerProfile', customerProfileSchema);
