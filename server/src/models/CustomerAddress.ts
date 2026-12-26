import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { ADDRESS_TYPE, type AddressType } from '../constants/statuses.js';

export interface ICustomerAddress extends Document {
  customer: mongoose.Types.ObjectId;
  type: AddressType;
  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;
  city: string;
  district?: string | null;
  state: string;
  pincode: string;
  residenceType?: 'OWNED' | 'RENTED' | 'PARENTAL' | 'COMPANY_PROVIDED' | null;
  yearsAtAddress?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

const customerAddressSchema = new Schema<ICustomerAddress>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(ADDRESS_TYPE),
      required: true,
    },
    addressLine1: { type: String, trim: true, maxlength: 200, default: '' },
    addressLine2: { type: String, trim: true, maxlength: 200, default: null },
    landmark: { type: String, trim: true, maxlength: 120, default: null },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    district: { type: String, trim: true, maxlength: 80, default: null },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    pincode: { type: String, required: true, trim: true, match: /^\d{6}$/ },
    residenceType: {
      type: String,
      enum: ['OWNED', 'RENTED', 'PARENTAL', 'COMPANY_PROVIDED', null],
      default: null,
    },
    yearsAtAddress: { type: Number, min: 0, max: 120, default: null },
  },
  { collection: 'customerAddresses', timestamps: true, versionKey: false }
);

customerAddressSchema.index({ customer: 1, type: 1 }, { unique: true });

export const CustomerAddress: Model<ICustomerAddress> =
  (mongoose.models.CustomerAddress as Model<ICustomerAddress>) ||
  mongoose.model<ICustomerAddress>('CustomerAddress', customerAddressSchema);
