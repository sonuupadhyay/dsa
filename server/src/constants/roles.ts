export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  DSA: 'DSA',
  AGENT: 'AGENT',
  LENDER: 'LENDER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ALL_ROLES = Object.values(ROLES);
