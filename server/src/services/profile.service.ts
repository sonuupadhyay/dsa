import { ADDRESS_TYPE } from '../constants/statuses.js';
import { Customer } from '../models/Customer.js';
import { CustomerProfile } from '../models/CustomerProfile.js';
import { CustomerAddress } from '../models/CustomerAddress.js';
import { CustomerEmployment } from '../models/CustomerEmployment.js';
import { CustomerFinancialDetail } from '../models/CustomerFinancialDetail.js';
import { AppError } from '../utils/appError.js';
import { maskAccountNumber } from '../utils/crypto.js';
import { calculateProfileCompletion } from '../utils/profileCompletion.js';
import { recordAudit } from './audit.service.js';

export async function getFullCustomerProfile(customerObjectId: string) {
  const [customer, profile, addresses, employment, financial] = await Promise.all([
    Customer.findOne({ _id: customerObjectId, isDeleted: false }).lean(),
    CustomerProfile.findOne({ customer: customerObjectId }).lean(),
    CustomerAddress.find({ customer: customerObjectId }).lean(),
    CustomerEmployment.findOne({ customer: customerObjectId }).lean(),
    CustomerFinancialDetail.findOne({ customer: customerObjectId }).lean(),
  ]);

  if (!customer) {
    throw new AppError(404, 'CUSTOMER_NOT_FOUND', 'Customer account not found.');
  }

  const currentAddress = addresses.find((a) => a.type === ADDRESS_TYPE.CURRENT) ?? null;
  const permanentAddress = addresses.find((a) => a.type === ADDRESS_TYPE.PERMANENT) ?? null;

  const completion = calculateProfileCompletion({
    customer,
    profile,
    currentAddress,
    employment,
    financial,
  });

  // Keep cached completionPercentage synchronized
  if (!profile || profile.completionPercentage !== completion.percentage) {
    await CustomerProfile.findOneAndUpdate(
      { customer: customerObjectId },
      { $set: { completionPercentage: completion.percentage } },
      { upsert: true, setDefaultsOnInsert: true }
    );
  }

  return {
    customer: {
      id: customer._id,
      customerId: customer.customerId,
      fullName: customer.fullName,
      mobile: customer.mobile,
      email: customer.email,
      dateOfBirth: customer.dateOfBirth,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode,
      role: customer.role,
      status: customer.status,
      isMobileVerified: customer.isMobileVerified,
      isEmailVerified: customer.isEmailVerified,
      referralCode: customer.referralCode,
      lastLoginAt: customer.lastLoginAt,
      createdAt: customer.createdAt,
    },
    personal: {
      fatherOrSpouseName: profile?.fatherOrSpouseName ?? '',
      gender: profile?.gender ?? null,
      maritalStatus: profile?.maritalStatus ?? null,
      sensitiveChangePending: profile?.sensitiveChangePending ?? false,
      pendingSensitiveFields: profile?.pendingSensitiveFields ?? [],
    },
    addresses: {
      current: currentAddress,
      permanent: permanentAddress,
    },
    employment,
    financial,
    completion,
  };
}

export async function updatePersonalProfile(
  customerObjectId: string,
  payload: {
    fullName?: string;
    dateOfBirth?: string;
    fatherOrSpouseName?: string;
    gender?: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY' | null;
    maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED' | null;
    currentAddress?: {
      addressLine1: string;
      addressLine2?: string;
      landmark?: string;
      city: string;
      district?: string;
      state: string;
      pincode: string;
      residenceType?: 'OWNED' | 'RENTED' | 'PARENTAL' | 'COMPANY_PROVIDED' | null;
      yearsAtAddress?: number;
    };
    permanentAddress?: {
      addressLine1: string;
      addressLine2?: string;
      landmark?: string;
      city: string;
      district?: string;
      state: string;
      pincode: string;
      residenceType?: 'OWNED' | 'RENTED' | 'PARENTAL' | 'COMPANY_PROVIDED' | null;
      yearsAtAddress?: number;
    };
    sameAsCurrentAddress?: boolean;
  },
  ctx?: { requestId?: string; ipAddress?: string }
) {
  const customer = await Customer.findOne({ _id: customerObjectId, isDeleted: false });
  if (!customer) {
    throw new AppError(404, 'CUSTOMER_NOT_FOUND', 'Customer account not found.');
  }

  const pendingSensitive: string[] = [];
  if (payload.fullName && payload.fullName.trim() !== customer.fullName) {
    customer.fullName = payload.fullName.trim();
    pendingSensitive.push('fullName');
  }
  if (payload.dateOfBirth) {
    const newDob = new Date(payload.dateOfBirth);
    if (customer.dateOfBirth.toISOString().slice(0, 10) !== newDob.toISOString().slice(0, 10)) {
      customer.dateOfBirth = newDob;
      pendingSensitive.push('dateOfBirth');
    }
  }
  if (payload.currentAddress) {
    customer.city = payload.currentAddress.city;
    customer.state = payload.currentAddress.state;
    customer.pincode = payload.currentAddress.pincode;
  }
  await customer.save();

  const profileUpdate: Record<string, unknown> = {};
  if (payload.fatherOrSpouseName !== undefined) {
    profileUpdate.fatherOrSpouseName = payload.fatherOrSpouseName.trim() || null;
  }
  if (payload.gender !== undefined) profileUpdate.gender = payload.gender;
  if (payload.maritalStatus !== undefined) profileUpdate.maritalStatus = payload.maritalStatus;
  if (pendingSensitive.length > 0) {
    profileUpdate.sensitiveChangePending = true;
    profileUpdate.pendingSensitiveFields = pendingSensitive;
  }

  await CustomerProfile.findOneAndUpdate(
    { customer: customerObjectId },
    { $set: profileUpdate },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  if (payload.currentAddress) {
    await CustomerAddress.findOneAndUpdate(
      { customer: customerObjectId, type: ADDRESS_TYPE.CURRENT },
      { $set: { ...payload.currentAddress, customer: customerObjectId, type: ADDRESS_TYPE.CURRENT } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  if (payload.sameAsCurrentAddress && payload.currentAddress) {
    await CustomerAddress.findOneAndUpdate(
      { customer: customerObjectId, type: ADDRESS_TYPE.PERMANENT },
      { $set: { ...payload.currentAddress, customer: customerObjectId, type: ADDRESS_TYPE.PERMANENT } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } else if (payload.permanentAddress) {
    await CustomerAddress.findOneAndUpdate(
      { customer: customerObjectId, type: ADDRESS_TYPE.PERMANENT },
      {
        $set: {
          ...payload.permanentAddress,
          customer: customerObjectId,
          type: ADDRESS_TYPE.PERMANENT,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  await recordAudit({
    actorId: customerObjectId,
    actorRole: customer.role,
    action: 'PROFILE_PERSONAL_UPDATED',
    resourceType: 'CustomerProfile',
    resourceId: customer.customerId,
    requestId: ctx?.requestId,
    ipAddress: ctx?.ipAddress,
    metadata: pendingSensitive.length ? { sensitiveFieldsChanged: pendingSensitive } : {},
  });

  return getFullCustomerProfile(customerObjectId);
}

export async function updateEmploymentProfile(
  customerObjectId: string,
  payload: {
    employmentType: 'SALARIED' | 'SELF_EMPLOYED_PROFESSIONAL' | 'SELF_EMPLOYED_BUSINESS' | 'OTHER';
    companyOrBusinessName?: string;
    designation?: string;
    industryType?: string;
    workExperienceMonths?: number;
    businessVintageMonths?: number;
    monthlyIncome?: number;
    annualIncome?: number;
    businessTurnover?: number;
    officeCity?: string;
    officePincode?: string;
  },
  ctx?: { requestId?: string; ipAddress?: string }
) {
  await CustomerEmployment.findOneAndUpdate(
    { customer: customerObjectId },
    { $set: { ...payload, customer: customerObjectId } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );

  await recordAudit({
    actorId: customerObjectId,
    actorRole: 'CUSTOMER',
    action: 'PROFILE_EMPLOYMENT_UPDATED',
    resourceType: 'CustomerEmployment',
    resourceId: customerObjectId,
    requestId: ctx?.requestId,
    ipAddress: ctx?.ipAddress,
  });

  return getFullCustomerProfile(customerObjectId);
}

export async function updateFinancialProfile(
  customerObjectId: string,
  payload: {
    monthlyIncome?: number;
    existingEmi?: number;
    existingLoanCount?: number;
    totalExistingLoanAmount?: number;
    monthlyExpenses?: number;
    bankName?: string;
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    accountType?: 'SAVINGS' | 'CURRENT' | 'SALARY' | null;
  },
  ctx?: { requestId?: string; ipAddress?: string }
) {
  const { accountNumber, ...rest } = payload;
  const updateData: Record<string, unknown> = { ...rest, customer: customerObjectId };

  // Store ONLY masked + last4 representation for customer safety in Phase 1
  if (accountNumber && accountNumber.trim().length >= 4) {
    const cleanDigits = accountNumber.replace(/\s+/g, '');
    updateData.accountNumberLast4 = cleanDigits.slice(-4);
    updateData.accountNumberMasked = maskAccountNumber(cleanDigits);
  }

  await CustomerFinancialDetail.findOneAndUpdate(
    { customer: customerObjectId },
    { $set: updateData },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );

  await recordAudit({
    actorId: customerObjectId,
    actorRole: 'CUSTOMER',
    action: 'PROFILE_FINANCIAL_UPDATED',
    resourceType: 'CustomerFinancialDetail',
    resourceId: customerObjectId,
    requestId: ctx?.requestId,
    ipAddress: ctx?.ipAddress,
  });

  return getFullCustomerProfile(customerObjectId);
}

export async function getProfileCompletion(customerObjectId: string) {
  const full = await getFullCustomerProfile(customerObjectId);
  return full.completion;
}
