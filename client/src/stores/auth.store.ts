import { create } from 'zustand';
import type { CustomerSummary } from '@/types/api';

interface AuthState {
  customer: CustomerSummary | null;
  accessToken: string | null;
  isInitialized: boolean;
  setSession: (customer: CustomerSummary, accessToken: string) => void;
  updateCustomer: (customer: CustomerSummary) => void;
  clearSession: () => void;
  setInitialized: (ready: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  customer: null,
  accessToken: null,
  isInitialized: false,
  setSession: (customer, accessToken) =>
    set({ customer, accessToken, isInitialized: true }),
  updateCustomer: (customer) => set({ customer }),
  clearSession: () =>
    set({ customer: null, accessToken: null, isInitialized: true }),
  setInitialized: (ready) => set({ isInitialized: ready }),
}));
