import { api } from '@/lib/api';
import type { ApiResponse } from '@/types/api';

export interface LoanCategory {
  _id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  accent: 'blue' | 'teal' | 'amber' | 'rose' | 'indigo';
  sortOrder: number;
}

export interface LoanProduct {
  _id: string;
  slug: string;
  categorySlug: string;
  name: string;
  shortDescription: string;
  description: string;
  minAmount?: number | null;
  maxAmount?: number | null;
  indicativeRateMin?: number | null;
  indicativeRateMax?: number | null;
  minTenureMonths?: number | null;
  maxTenureMonths?: number | null;
  processingFeeInfo?: string | null;
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  availableLocations: string[];
}

export interface FaqItem {
  _id: string;
  question: string;
  answer: string;
  category: string;
}

function assertArrayResponse<T>(payload: unknown, endpoint: string): T[] {
  if (
    payload &&
    typeof payload === 'object' &&
    'success' in payload &&
    (payload as ApiResponse<unknown>).success === true &&
    Array.isArray((payload as ApiResponse<unknown>).data)
  ) {
    return (payload as ApiResponse<T[]>).data;
  }
  throw new Error(
    `API endpoint ${endpoint} did not return valid JSON data. Verify VITE_API_BASE_URL points to the live NSC backend.`
  );
}

export const publicService = {
  async getCategories() {
    const res = await api.get<ApiResponse<LoanCategory[]>>('/public/categories');
    return assertArrayResponse<LoanCategory>(res.data, '/public/categories');
  },
  async getProducts(params?: {
    category?: string;
    q?: string;
    sort?: 'order' | 'name_asc' | 'name_desc';
  }) {
    const search = new URLSearchParams();
    if (params?.category) search.set('category', params.category);
    if (params?.q) search.set('q', params.q);
    if (params?.sort) search.set('sort', params.sort);
    const qs = search.toString();
    const endpoint = `/public/products${qs ? `?${qs}` : ''}`;
    const res = await api.get<ApiResponse<LoanProduct[]>>(endpoint);
    return assertArrayResponse<LoanProduct>(res.data, endpoint);
  },
  async getProductBySlug(slug: string) {
    const endpoint = `/public/products/${encodeURIComponent(slug)}`;
    const res = await api.get<ApiResponse<LoanProduct>>(endpoint);
    if (!res.data?.success || !res.data?.data) {
      throw new Error(`Invalid response received from ${endpoint}.`);
    }
    return res.data.data;
  },
  async getFaqs() {
    const res = await api.get<ApiResponse<FaqItem[]>>('/public/faqs');
    return assertArrayResponse<FaqItem>(res.data, '/public/faqs');
  },
  async submitContact(payload: {
    fullName: string;
    mobile: string;
    email: string;
    subject: string;
    message: string;
  }) {
    const res = await api.post<ApiResponse<{ id: string; status: string }>>(
      '/public/contact',
      payload
    );
    return res.data;
  },
};
