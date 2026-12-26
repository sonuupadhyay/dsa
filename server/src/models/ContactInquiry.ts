import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IContactInquiry extends Document {
  fullName: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'REVIEWED' | 'CLOSED';
  createdAt: Date;
  updatedAt: Date;
}

const contactInquirySchema = new Schema<IContactInquiry>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    mobile: { type: String, required: true, trim: true, match: /^[6-9]\d{9}$/ },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['OPEN', 'REVIEWED', 'CLOSED'], default: 'OPEN' },
  },
  { collection: 'contactInquiries', timestamps: true, versionKey: false }
);

export const ContactInquiry: Model<IContactInquiry> =
  (mongoose.models.ContactInquiry as Model<IContactInquiry>) ||
  mongoose.model<IContactInquiry>('ContactInquiry', contactInquirySchema);
