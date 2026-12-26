import { create } from 'zustand';
import type { CustomerSummary } from '@/types/api';

// Non-sensitive boolean hint only (NO tokens, secrets, or PII stored in localStorage)
const SESSION_HINT_KEY = 'nsc_has_session';

export function hasSessionHint(): boolean {
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSessionHint(active: boolean): void {
  try {
    if (active) {
      window.localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Storage unavailable (private browsing restrictions)
  }
}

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
  setSession: (customer, accessToken) => {
    writeSessionHint(true);
    set({ customer, accessToken, isInitialized: true });
  },
  updateCustomer: (customer) => set({ customer }),
  clearSession: () => {
    writeSessionHint(false);
    set({ customer: null, accessToken: null, isInitialized: true });
  },
  setInitialized: (ready) => set({ isInitialized: ready }),
}));
