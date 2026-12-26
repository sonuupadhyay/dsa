import { Counter } from '../models/Counter.js';

export async function generateCustomerId(): Promise<string> {
  const year = new Date().getFullYear();
  const key = `customer_${year}`;
  const doc = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const padded = String(doc.seq).padStart(6, '0');
  return `NSC-CUST-${year}-${padded}`;
}

export async function generateReferralCode(customerId: string): Promise<string> {
  const suffix = customerId.split('-').pop() || '000001';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let tag = '';
  for (let i = 0; i < 4; i++) {
    tag += chars[Math.floor(Math.random() * chars.length)];
  }
  return `NSC${tag}${suffix.slice(-4)}`;
}

export async function generateApplicationId(): Promise<string> {
  const year = new Date().getFullYear();
  const key = `application_${year}`;
  const doc = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const padded = String(doc.seq).padStart(6, '0');
  return `NSC-APP-${year}-${padded}`;
}
