import { api } from '@/lib/api';
import type { ApiResponse, ConsentPurpose, ConsentsResponse } from '@/types/api';

export const consentService = {
  async list() {
    const res = await api.get<ApiResponse<ConsentsResponse>>('/customer/consents');
    return res.data.data;
  },

  async grant(purpose: ConsentPurpose) {
    const res = await api.post<ApiResponse<unknown>>('/customer/consents', { purpose });
    return res.data;
  },

  async withdraw(purpose: ConsentPurpose, reason?: string) {
    const res = await api.post<ApiResponse<unknown>>('/customer/consents/withdraw', {
      purpose,
      reason,
    });
    return res.data;
  },
};
