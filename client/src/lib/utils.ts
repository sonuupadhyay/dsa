import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value?: string | Date | null, pattern = 'dd MMM yyyy'): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return format(date, pattern);
}

export function formatDateTime(value?: string | Date | null): string {
  return formatDate(value, 'dd MMM yyyy, hh:mm a');
}

export function formatINR(amount?: number | null): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getInitials(name?: string | null): string {
  if (!name) return 'NS';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  if (typeof err === 'object') {
    const maybe = err as {
      code?: string;
      response?: { data?: { error?: { message?: string; details?: Array<{ message: string }> } } };
      message?: string;
    };
    const apiMsg = maybe.response?.data?.error?.message;
    if (apiMsg) {
      const firstDetail = maybe.response?.data?.error?.details?.[0]?.message;
      return firstDetail ? `${apiMsg} (${firstDetail})` : apiMsg;
    }
    if (maybe.code === 'ERR_NETWORK' || maybe.message === 'Network Error') {
      return 'Unable to connect to the NSC server. Please ensure the backend service is running and try again.';
    }
    if (maybe.message) return maybe.message;
  }
  return fallback;
}
