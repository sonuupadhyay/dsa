import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IFaq extends Document {
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const faqSchema = new Schema<IFaq>(
  {
    question: { type: String, required: true, trim: true, maxlength: 300 },
    answer: { type: String, required: true, trim: true, maxlength: 1500 },
    category: { type: String, default: 'General', trim: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { collection: 'faqs', timestamps: true, versionKey: false }
);

export const Faq: Model<IFaq> =
  (mongoose.models.Faq as Model<IFaq>) || mongoose.model<IFaq>('Faq', faqSchema);
