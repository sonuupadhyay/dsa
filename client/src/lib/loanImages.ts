const PRODUCT_IMAGE_MAP: Record<string, string> = {
  'personal-loan': '/images/loans/personal-loan.jpg',
  'salary-loan': '/images/loans/salary-loan.jpg',
  'professional-loan': '/images/loans/professional-loan.jpg',
};

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  'personal-finance': '/images/loans/personal-loan.jpg',
  'business-finance': '/images/loans/business-finance.jpg',
  'property-finance': '/images/loans/property-finance.jpg',
  'vehicle-finance': '/images/loans/vehicle-finance.jpg',
  'other-finance': '/images/loans/other-finance.jpg',
};

export function getLoanCategoryImage(categorySlug?: string): string {
  if (!categorySlug) return '/images/loans/personal-loan.jpg';
  return CATEGORY_IMAGE_MAP[categorySlug] || '/images/loans/other-finance.jpg';
}

export function getLoanProductImage(productSlug: string, categorySlug?: string): string {
  return PRODUCT_IMAGE_MAP[productSlug] || getLoanCategoryImage(categorySlug);
}
