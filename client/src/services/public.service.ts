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

export const publicService = {
  async getCategories() {
    const res = await api.get<ApiResponse<LoanCategory[]>>('/public/categories');
    return res.data.data;
  },
  async getProducts(params?: { category?: string; q?: string }) {
    const search = new URLSearchParams();
    if (params?.category) search.set('category', params.category);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString();
    const res = await api.get<ApiResponse<LoanProduct[]>>(
      `/public/products${qs ? `?${qs}` : ''}`
    );
    return res.data.data;
  },
  async getFaqs() {
    const res = await api.get<ApiResponse<FaqItem[]>>('/public/faqs');
    return res.data.data;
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
