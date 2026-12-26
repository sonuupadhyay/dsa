import { api } from '@/lib/api';
import type {
  ActiveSession,
  ApiResponse,
  CustomerSummary,
  LoginHistoryItem,
} from '@/types/api';

export interface RegisterPayload {
  fullName: string;
  mobile: string;
  email: string;
  dateOfBirth: string;
  city: string;
  state: string;
  pincode: string;
  referralCode?: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
  marketingConsent: boolean;
}

export interface RegisterResponse {
  customer: CustomerSummary;
  otpDispatch: {
    sent: boolean;
    channel: 'MOBILE' | 'EMAIL';
    maskedTarget: string;
    expiresInSeconds: number;
    resendAfterSeconds: number;
    provider: string;
    devOtp?: string;
  } | null;
  otpError: string | null;
}

export const authService = {
  async register(payload: RegisterPayload) {
    const res = await api.post<ApiResponse<RegisterResponse>>(
      '/customer/auth/register',
      payload
    );
    return res.data;
  },

  async login(payload: { identifier: string; password: string }) {
    const res = await api.post<
      ApiResponse<{ customer: CustomerSummary; accessToken: string; sessionId: string }>
    >('/customer/auth/login', payload);
    return res.data;
  },

  async requestOtp(payload: {
    identifier: string;
    purpose: 'MOBILE_VERIFY' | 'EMAIL_VERIFY' | 'LOGIN' | 'PASSWORD_RESET';
  }) {
    const res = await api.post<
      ApiResponse<{
        sent: boolean;
        channel: 'MOBILE' | 'EMAIL';
        maskedTarget: string;
        expiresInSeconds: number;
        resendAfterSeconds: number;
        devOtp?: string;
      }>
    >('/customer/auth/request-otp', payload);
    return res.data;
  },

  async verifyOtp(payload: {
    identifier: string;
    purpose: 'MOBILE_VERIFY' | 'EMAIL_VERIFY' | 'LOGIN' | 'PASSWORD_RESET';
    code: string;
  }) {
    const res = await api.post<
      ApiResponse<{
        verified: boolean;
        customer?: CustomerSummary;
        accessToken?: string;
        sessionId?: string;
      }>
    >('/customer/auth/verify-otp', payload);
    return res.data;
  },

  async refreshSession() {
    const res = await api.post<
      ApiResponse<{ customer: CustomerSummary; accessToken: string }>
    >('/customer/auth/refresh-token');
    return res.data;
  },

  async logout() {
    const res = await api.post<ApiResponse<null>>('/customer/auth/logout');
    return res.data;
  },

  async logoutOtherDevices() {
    const res = await api.post<ApiResponse<{ revokedCount: number }>>(
      '/customer/auth/logout-all'
    );
    return res.data;
  },

  async forgotPassword(identifier: string) {
    const res = await api.post<ApiResponse<unknown>>('/customer/auth/forgot-password', {
      identifier,
    });
    return res.data;
  },

  async resetPassword(payload: {
    identifier: string;
    code: string;
    newPassword: string;
    confirmPassword: string;
  }) {
    const res = await api.post<ApiResponse<null>>('/customer/auth/reset-password', payload);
    return res.data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) {
    const res = await api.post<ApiResponse<null>>('/customer/auth/change-password', payload);
    return res.data;
  },

  async getSessions() {
    const res = await api.get<ApiResponse<ActiveSession[]>>('/customer/auth/sessions');
    return res.data.data;
  },

  async revokeSession(sessionId: string) {
    const res = await api.delete<ApiResponse<{ revoked: boolean }>>(
      `/customer/auth/sessions/${sessionId}`
    );
    return res.data;
  },

  async getLoginHistory(limit = 25) {
    const res = await api.get<ApiResponse<LoginHistoryItem[]>>(
      `/customer/auth/login-history?limit=${limit}`
    );
    return res.data.data;
  },
};
