export interface ApiResponse<T> {
  success: boolean;
  requestId?: string;
  message?: string;
  data: T;
}

export interface ApiErrorBody {
  success: false;
  requestId?: string;
  error: {
    code: string;
    message: string;
    details?: Array<{ path: string; message: string }>;
  };
}

export type CustomerStatus =
  | 'PENDING_VERIFICATION'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'CLOSURE_REQUESTED'
  | 'CLOSED';

export interface CustomerSummary {
  id: string;
  customerId: string;
  fullName: string;
  mobile: string;
  email: string;
  dateOfBirth: string;
  city: string;
  state: string;
  pincode: string;
  role: string;
  status: CustomerStatus;
  isMobileVerified: boolean;
  isEmailVerified: boolean;
  referralCode: string;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface AddressData {
  type?: 'CURRENT' | 'PERMANENT';
  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;
  city: string;
  district?: string | null;
  state: string;
  pincode: string;
  residenceType?: 'OWNED' | 'RENTED' | 'PARENTAL' | 'COMPANY_PROVIDED' | null;
  yearsAtAddress?: number | null;
}

export interface EmploymentData {
  employmentType:
    | 'SALARIED'
    | 'SELF_EMPLOYED_PROFESSIONAL'
    | 'SELF_EMPLOYED_BUSINESS'
    | 'OTHER';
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
}

export interface FinancialData {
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
}

export interface ProfileCompletion {
  percentage: number;
  sections: {
    personal: number;
    address: number;
    employment: number;
    financial: number;
    verification: number;
  };
  missingItems: Array<{ key: string; section: string; label: string }>;
}

export interface FullCustomerProfile {
  customer: CustomerSummary;
  personal: {
    fatherOrSpouseName: string;
    gender: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY' | null;
    maritalStatus: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED' | null;
    sensitiveChangePending: boolean;
    pendingSensitiveFields: string[];
  };
  addresses: {
    current: AddressData | null;
    permanent: AddressData | null;
  };
  employment: EmploymentData | null;
  financial: FinancialData | null;
  completion: ProfileCompletion;
}

export interface ActiveSession {
  id: string;
  deviceLabel: string;
  ipAddress?: string | null;
  lastUsedAt: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export interface LoginHistoryItem {
  _id: string;
  event: string;
  success: boolean;
  reason?: string | null;
  ipAddress?: string | null;
  deviceLabel?: string | null;
  createdAt: string;
}

export type ConsentPurpose =
  | 'TERMS_AND_CONDITIONS'
  | 'PRIVACY_POLICY'
  | 'DATA_PROCESSING'
  | 'LENDER_DATA_SHARING'
  | 'CREDIT_BUREAU_CHECK'
  | 'MARKETING_COMMUNICATION';

export interface ConsentSummaryItem {
  purpose: ConsentPurpose;
  optional: boolean;
  currentStatus: 'GRANTED' | 'WITHDRAWN' | 'NOT_RECORDED';
  version: string;
  updatedAt: string | null;
}

export interface ConsentHistoryItem {
  _id: string;
  purpose: ConsentPurpose;
  version: string;
  status: 'GRANTED' | 'WITHDRAWN';
  grantedAt?: string | null;
  withdrawnAt?: string | null;
  ipAddress?: string | null;
  createdAt: string;
}

export interface ConsentsResponse {
  summary: ConsentSummaryItem[];
  history: ConsentHistoryItem[];
}
