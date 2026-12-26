import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ILoanProduct extends Document {
  slug: string;
  categorySlug: string;
  name: string;
  shortDescription: string;
  description: string;
  minAmount?: number | null;
  maxAmount?: number | null;
  indicativeRateMin?: number | null;
  indicativeRateMax?: number | null;
  minTenureMonths?: number | null;
  maxTenureMonths?: number | null;
  processingFeeInfo?: string | null;
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  availableLocations: string[];
  isActive: boolean;
  isApproved: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const loanProductSchema = new Schema<ILoanProduct>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    categorySlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    shortDescription: { type: String, required: true, trim: true, maxlength: 240 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    minAmount: { type: Number, default: null },
    maxAmount: { type: Number, default: null },
    indicativeRateMin: { type: Number, default: null },
    indicativeRateMax: { type: Number, default: null },
    minTenureMonths: { type: Number, default: null },
    maxTenureMonths: { type: Number, default: null },
    processingFeeInfo: { type: String, default: null },
    eligibilityCriteria: { type: [String], default: [] },
    requiredDocuments: { type: [String], default: [] },
    availableLocations: { type: [String], default: ['Pan India'] },
    isActive: { type: Boolean, default: true, index: true },
    isApproved: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { collection: 'loanProducts', timestamps: true, versionKey: false }
);

export const LoanProduct: Model<ILoanProduct> =
  (mongoose.models.LoanProduct as Model<ILoanProduct>) ||
  mongoose.model<ILoanProduct>('LoanProduct', loanProductSchema);
