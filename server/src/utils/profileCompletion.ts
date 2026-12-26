export interface CompletionCheckItem {
  key: string;
  section: 'personal' | 'address' | 'employment' | 'financial' | 'verification';
  label: string;
  completed: boolean;
  weight: number;
}

export interface ProfileCompletionResult {
  percentage: number;
  sections: {
    personal: number;
    address: number;
    employment: number;
    financial: number;
    verification: number;
  };
  missingItems: Array<{ key: string; section: string; label: string }>;
  items: CompletionCheckItem[];
}

export function calculateProfileCompletion(input: {
  customer: {
    fullName?: string;
    mobile?: string;
    email?: string;
    dateOfBirth?: Date | string | null;
    isMobileVerified?: boolean;
    isEmailVerified?: boolean;
  };
  profile?: {
    fatherOrSpouseName?: string | null;
    gender?: string | null;
    maritalStatus?: string | null;
  } | null;
  currentAddress?: {
    addressLine1?: string | null;
    city?: string | null;
    district?: string | null;
    state?: string | null;
    pincode?: string | null;
  } | null;
  employment?: {
    employmentType?: string | null;
    companyOrBusinessName?: string | null;
    monthlyIncome?: number | null;
    annualIncome?: number | null;
    workExperienceMonths?: number | null;
    businessVintageMonths?: number | null;
  } | null;
  financial?: {
    monthlyIncome?: number | null;
    monthlyExpenses?: number | null;
    existingLoanCount?: number | null;
    bankName?: string | null;
    accountNumberLast4?: string | null;
  } | null;
}): ProfileCompletionResult {
  const { customer, profile, currentAddress, employment, financial } = input;
  const hasValue = (v: unknown): boolean => {
    if (v === null || v === undefined) return false;
    if (typeof v === 'string') return v.trim().length > 0;
    if (typeof v === 'number') return !Number.isNaN(v) && v >= 0;
    return true;
  };

  const items: CompletionCheckItem[] = [
    { key: 'fullName', section: 'personal', label: 'Full Name', completed: hasValue(customer.fullName), weight: 8 },
    { key: 'dateOfBirth', section: 'personal', label: 'Date of Birth', completed: hasValue(customer.dateOfBirth), weight: 6 },
    { key: 'fatherOrSpouseName', section: 'personal', label: "Father's / Spouse Name", completed: hasValue(profile?.fatherOrSpouseName), weight: 6 },
    { key: 'gender', section: 'personal', label: 'Gender', completed: hasValue(profile?.gender), weight: 5 },
    { key: 'mobileVerified', section: 'verification', label: 'Mobile OTP Verified', completed: Boolean(customer.isMobileVerified), weight: 10 },
    { key: 'emailVerified', section: 'verification', label: 'Email Verified', completed: Boolean(customer.isEmailVerified), weight: 5 },
    { key: 'addressLine1', section: 'address', label: 'Current Street Address', completed: hasValue(currentAddress?.addressLine1), weight: 8 },
    { key: 'cityDistrict', section: 'address', label: 'City & District', completed: hasValue(currentAddress?.city) && hasValue(currentAddress?.district), weight: 6 },
    { key: 'statePincode', section: 'address', label: 'State & Pincode', completed: hasValue(currentAddress?.state) && hasValue(currentAddress?.pincode), weight: 6 },
    { key: 'employmentType', section: 'employment', label: 'Employment Type', completed: hasValue(employment?.employmentType), weight: 8 },
    { key: 'companyOrBusinessName', section: 'employment', label: 'Company / Business Name', completed: hasValue(employment?.companyOrBusinessName), weight: 6 },
    { key: 'employmentIncome', section: 'employment', label: 'Employment Income', completed: hasValue(employment?.monthlyIncome) || hasValue(employment?.annualIncome), weight: 6 },
    { key: 'experienceOrVintage', section: 'employment', label: 'Work Experience / Business Vintage', completed: hasValue(employment?.workExperienceMonths) || hasValue(employment?.businessVintageMonths), weight: 5 },
    { key: 'financialIncome', section: 'financial', label: 'Monthly Income (Financial)', completed: hasValue(financial?.monthlyIncome), weight: 5 },
    { key: 'monthlyExpenses', section: 'financial', label: 'Monthly Expenses', completed: hasValue(financial?.monthlyExpenses), weight: 5 },
    { key: 'existingLoans', section: 'financial', label: 'Existing Loan Details', completed: hasValue(financial?.existingLoanCount), weight: 2 },
    { key: 'bankDetails', section: 'financial', label: 'Bank Account Reference', completed: hasValue(financial?.bankName) && hasValue(financial?.accountNumberLast4), weight: 3 },
  ];

  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const earnedWeight = items.reduce((sum, item) => sum + (item.completed ? item.weight : 0), 0);

  const sectionPct = (section: CompletionCheckItem['section']): number => {
    const subset = items.filter((i) => i.section === section);
    const total = subset.reduce((s, i) => s + i.weight, 0);
    if (total === 0) return 0;
    const earned = subset.reduce((s, i) => s + (i.completed ? i.weight : 0), 0);
    return Math.round((earned / total) * 100);
  };

  return {
    percentage: totalWeight === 0 ? 0 : Math.round((earnedWeight / totalWeight) * 100),
    sections: {
      personal: sectionPct('personal'),
      address: sectionPct('address'),
      employment: sectionPct('employment'),
      financial: sectionPct('financial'),
      verification: sectionPct('verification'),
    },
    missingItems: items
      .filter((i) => !i.completed)
      .map(({ key, section, label }) => ({ key, section, label })),
    items,
  };
}
