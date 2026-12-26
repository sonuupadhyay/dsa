import { api } from '@/lib/api';
import type {
  AddressData,
  ApiResponse,
  EmploymentData,
  FullCustomerProfile,
  ProfileCompletion,
} from '@/types/api';

export const profileService = {
  async getProfile() {
    const res = await api.get<ApiResponse<FullCustomerProfile>>('/customer/profile');
    return res.data.data;
  },

  async getCompletion() {
    const res = await api.get<ApiResponse<ProfileCompletion>>(
      '/customer/profile/completion'
    );
    return res.data.data;
  },

  async updatePersonal(payload: {
    fullName?: string;
    dateOfBirth?: string;
    fatherOrSpouseName?: string;
    gender?: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY' | null;
    maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED' | null;
    currentAddress?: AddressData;
    permanentAddress?: AddressData;
    sameAsCurrentAddress?: boolean;
  }) {
    const res = await api.patch<ApiResponse<FullCustomerProfile>>(
      '/customer/profile/personal',
      payload
    );
    return res.data.data;
  },

  async updateEmployment(payload: Partial<EmploymentData> & {
    employmentType: EmploymentData['employmentType'];
  }) {
    const res = await api.patch<ApiResponse<FullCustomerProfile>>(
      '/customer/profile/employment',
      payload
    );
    return res.data.data;
  },

  async updateFinancial(payload: {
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
  }) {
    const res = await api.patch<ApiResponse<FullCustomerProfile>>(
      '/customer/profile/financial',
      payload
    );
    return res.data.data;
  },
};
