import { z } from 'zod';
import { EMPLOYMENT_TYPE } from '../constants/statuses.js';

const addressSchema = z.object({
  addressLine1: z.string().trim().min(3, 'Street address is required.').max(200),
  addressLine2: z.string().trim().max(200).optional(),
  landmark: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, 'City is required.').max(80),
  district: z.string().trim().min(2, 'District is required.').max(80).optional(),
  state: z.string().trim().min(2, 'State is required.').max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode.'),
  residenceType: z
    .enum(['OWNED', 'RENTED', 'PARENTAL', 'COMPANY_PROVIDED'])
    .nullable()
    .optional(),
  yearsAtAddress: z.coerce.number().min(0).max(120).optional(),
});

export const updatePersonalSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2).max(120).optional(),
    dateOfBirth: z
      .string()
      .refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date of birth.')
      .optional(),
    fatherOrSpouseName: z.string().trim().max(120).optional(),
    gender: z
      .enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'])
      .nullable()
      .optional(),
    maritalStatus: z
      .enum(['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'])
      .nullable()
      .optional(),
    currentAddress: addressSchema.optional(),
    permanentAddress: addressSchema.optional(),
    sameAsCurrentAddress: z.boolean().optional(),
  }),
});

export const updateEmploymentSchema = z.object({
  body: z.object({
    employmentType: z.enum([
      EMPLOYMENT_TYPE.SALARIED,
      EMPLOYMENT_TYPE.SELF_EMPLOYED_PROFESSIONAL,
      EMPLOYMENT_TYPE.SELF_EMPLOYED_BUSINESS,
      EMPLOYMENT_TYPE.OTHER,
    ]),
    companyOrBusinessName: z.string().trim().max(160).optional(),
    designation: z.string().trim().max(100).optional(),
    industryType: z.string().trim().max(100).optional(),
    workExperienceMonths: z.coerce.number().int().min(0).max(840).optional(),
    businessVintageMonths: z.coerce.number().int().min(0).max(1200).optional(),
    monthlyIncome: z.coerce.number().min(0).optional(),
    annualIncome: z.coerce.number().min(0).optional(),
    businessTurnover: z.coerce.number().min(0).optional(),
    officeCity: z.string().trim().max(80).optional(),
    officePincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, 'Office pincode must be 6 digits.')
      .optional()
      .or(z.literal('')),
  }),
});

export const updateFinancialSchema = z.object({
  body: z.object({
    monthlyIncome: z.coerce.number().min(0).optional(),
    existingEmi: z.coerce.number().min(0).optional(),
    existingLoanCount: z.coerce.number().int().min(0).max(100).optional(),
    totalExistingLoanAmount: z.coerce.number().min(0).optional(),
    monthlyExpenses: z.coerce.number().min(0).optional(),
    bankName: z.string().trim().max(120).optional(),
    accountHolderName: z.string().trim().max(120).optional(),
    accountNumber: z
      .string()
      .trim()
      .regex(/^\d{9,18}$/, 'Account number must be 9 to 18 digits.')
      .optional()
      .or(z.literal('')),
    ifscCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter a valid 11-character IFSC code.')
      .optional()
      .or(z.literal('')),
    accountType: z.enum(['SAVINGS', 'CURRENT', 'SALARY']).nullable().optional(),
  }),
});

export const updateCompositeProfileSchema = z.object({
  body: z.object({
    personal: updatePersonalSchema.shape.body.optional(),
    employment: updateEmploymentSchema.shape.body.optional(),
    financial: updateFinancialSchema.shape.body.optional(),
  }),
});
