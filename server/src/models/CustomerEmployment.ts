import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { EMPLOYMENT_TYPE, type EmploymentType } from '../constants/statuses.js';

export interface ICustomerEmployment extends Document {
  customer: mongoose.Types.ObjectId;
  employmentType: EmploymentType;
  companyOrBusinessName?: string | null;
  designation?: string | null;
  industryType?: string | null;
  workExperienceMonths?: number | null;
  businessVintageMonths?: number | null;
  monthlyIncome?: number | null;
  annualIncome?: number | null;
  businessTurnover?: number | null;
  officeCity?: string | null;
  officePincode?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const customerEmploymentSchema = new Schema<ICustomerEmployment>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      unique: true,
    },
    employmentType: {
      type: String,
      enum: Object.values(EMPLOYMENT_TYPE),
      required: true,
    },
    companyOrBusinessName: { type: String, trim: true, maxlength: 160, default: null },
    designation: { type: String, trim: true, maxlength: 100, default: null },
    industryType: { type: String, trim: true, maxlength: 100, default: null },
    workExperienceMonths: { type: Number, min: 0, max: 840, default: null },
    businessVintageMonths: { type: Number, min: 0, max: 1200, default: null },
    monthlyIncome: { type: Number, min: 0, default: null },
    annualIncome: { type: Number, min: 0, default: null },
    businessTurnover: { type: Number, min: 0, default: null },
    officeCity: { type: String, trim: true, maxlength: 80, default: null },
    officePincode: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: (v: string | null | undefined) => !v || /^\d{6}$/.test(v),
        message: 'Office pincode must be 6 digits',
      },
    },
  },
  { collection: 'customerEmployment', timestamps: true, versionKey: false }
);

export const CustomerEmployment: Model<ICustomerEmployment> =
  (mongoose.models.CustomerEmployment as Model<ICustomerEmployment>) ||
  mongoose.model<ICustomerEmployment>('CustomerEmployment', customerEmploymentSchema);
