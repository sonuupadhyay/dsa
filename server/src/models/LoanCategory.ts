import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ILoanCategory extends Document {
  slug: string;
  name: string;
  description: string;
  icon: string;
  accent: 'blue' | 'teal' | 'amber' | 'rose' | 'indigo';
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const loanCategorySchema = new Schema<ILoanCategory>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 400 },
    icon: { type: String, default: 'wallet', trim: true },
    accent: {
      type: String,
      enum: ['blue', 'teal', 'amber', 'rose', 'indigo'],
      default: 'blue',
    },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { collection: 'loanCategories', timestamps: true, versionKey: false }
);

export const LoanCategory: Model<ILoanCategory> =
  (mongoose.models.LoanCategory as Model<ILoanCategory>) ||
  mongoose.model<ILoanCategory>('LoanCategory', loanCategorySchema);
