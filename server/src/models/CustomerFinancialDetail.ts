import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ICustomerFinancialDetail extends Document {
  customer: mongoose.Types.ObjectId;
  monthlyIncome?: number | null;
  existingEmi?: number | null;
  existingLoanCount?: number | null;
  totalExistingLoanAmount?: number | null;
  monthlyExpenses?: number | null;
  bankName?: string | null;
  accountHolderName?: string | null;
  accountNumberLast4?: string | null;
  accountNumberMasked?: string | null;
  ifscCode?: string | null;
  accountType?: 'SAVINGS' | 'CURRENT' | 'SALARY' | null;
  createdAt: Date;
  updatedAt: Date;
}

const customerFinancialDetailSchema = new Schema<ICustomerFinancialDetail>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      unique: true,
    },
    monthlyIncome: { type: Number, min: 0, default: null },
    existingEmi: { type: Number, min: 0, default: 0 },
    existingLoanCount: { type: Number, min: 0, max: 100, default: 0 },
    totalExistingLoanAmount: { type: Number, min: 0, default: 0 },
    monthlyExpenses: { type: Number, min: 0, default: null },
    bankName: { type: String, trim: true, maxlength: 120, default: null },
    accountHolderName: { type: String, trim: true, maxlength: 120, default: null },
    accountNumberLast4: { type: String, trim: true, maxlength: 4, default: null },
    accountNumberMasked: { type: String, trim: true, maxlength: 30, default: null },
    ifscCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
      validate: {
        validator: (v: string | null | undefined) =>
          !v || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v),
        message: 'Invalid IFSC code format',
      },
    },
    accountType: {
      type: String,
      enum: ['SAVINGS', 'CURRENT', 'SALARY', null],
      default: null,
    },
  },
  { collection: 'customerFinancialDetails', timestamps: true, versionKey: false }
);

export const CustomerFinancialDetail: Model<ICustomerFinancialDetail> =
  (mongoose.models.CustomerFinancialDetail as Model<ICustomerFinancialDetail>) ||
  mongoose.model<ICustomerFinancialDetail>(
    'CustomerFinancialDetail',
    customerFinancialDetailSchema
  );
