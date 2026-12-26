import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { setupTestDb } from './setup.js';

setupTestDb();
const app = createApp();

async function registerAndLogin(overrides: Record<string, unknown> = {}) {
  const payload = {
    fullName: 'Priya Verma',
    mobile: '9826012345',
    email: 'priya.verma@example.com',
    dateOfBirth: '1992-08-22',
    city: 'Indore',
    state: 'Madhya Pradesh',
    pincode: '452001',
    password: 'StrongPassword@123',
    confirmPassword: 'StrongPassword@123',
    acceptTerms: true,
    acceptPrivacy: true,
    ...overrides,
  };
  await request(app).post('/api/customer/auth/register').send(payload);
  const login = await request(app).post('/api/customer/auth/login').send({
    identifier: payload.email,
    password: payload.password,
  });
  return {
    token: login.body.data.accessToken as string,
    customer: login.body.data.customer,
  };
}

describe('NSC Customer Profile, Completion & Consent API', () => {
  it('updates personal, employment, financial details and increases completion percentage', async () => {
    const { token } = await registerAndLogin();

    const initial = await request(app)
      .get('/api/customer/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(initial.status).toBe(200);
    const startPct = initial.body.data.completion.percentage as number;

    const personalRes = await request(app)
      .patch('/api/customer/profile/personal')
      .set('Authorization', `Bearer ${token}`)
      .send({
        fatherOrSpouseName: 'Rajesh Verma',
        gender: 'FEMALE',
        maritalStatus: 'MARRIED',
        currentAddress: {
          addressLine1: '14 Vijay Nagar Main Road',
          city: 'Indore',
          district: 'Indore',
          state: 'Madhya Pradesh',
          pincode: '452010',
          residenceType: 'OWNED',
          yearsAtAddress: 5,
        },
        sameAsCurrentAddress: true,
      });
    expect(personalRes.status).toBe(200);
    expect(personalRes.body.data.addresses.permanent.pincode).toBe('452010');

    const empRes = await request(app)
      .patch('/api/customer/profile/employment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        employmentType: 'SALARIED',
        companyOrBusinessName: 'MP Tech Solutions',
        designation: 'Senior Analyst',
        workExperienceMonths: 60,
        monthlyIncome: 85000,
        annualIncome: 1020000,
      });
    expect(empRes.status).toBe(200);

    const finRes = await request(app)
      .patch('/api/customer/profile/financial')
      .set('Authorization', `Bearer ${token}`)
      .send({
        monthlyIncome: 85000,
        existingEmi: 12000,
        existingLoanCount: 1,
        totalExistingLoanAmount: 350000,
        monthlyExpenses: 28000,
        bankName: 'State Bank of India',
        accountHolderName: 'Priya Verma',
        accountNumber: '123456789012',
        ifscCode: 'SBIN0001234',
        accountType: 'SALARY',
      });
    expect(finRes.status).toBe(200);
    expect(finRes.body.data.financial.accountNumberMasked).toMatch(/^\*+9012$/);
    expect(finRes.body.data.financial.accountNumber).toBeUndefined();
    expect(finRes.body.data.completion.percentage).toBeGreaterThan(startPct);
    expect(finRes.body.data.completion.percentage).toBe(85); // 100 - 15 (mobile + email unverified)
  });

  it('enforces customer data isolation and blocks unauthenticated access', async () => {
    const userA = await registerAndLogin({
      mobile: '9826011111',
      email: 'usera@example.com',
    });
    const userB = await registerAndLogin({
      mobile: '9826022222',
      email: 'userb@example.com',
    });

    await request(app)
      .patch('/api/customer/profile/personal')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ fatherOrSpouseName: 'Secret Father A' });

    // Even if userB sends userA's customerId in body/query, server uses ONLY authenticated session
    const resB = await request(app)
      .get(`/api/customer/profile?customerId=${userA.customer.customerId}`)
      .set('Authorization', `Bearer ${userB.token}`);

    expect(resB.status).toBe(200);
    expect(resB.body.data.customer.email).toBe('userb@example.com');
    expect(resB.body.data.personal.fatherOrSpouseName).toBe('');

    const unauth = await request(app).get('/api/customer/profile');
    expect(unauth.status).toBe(401);
  });

  it('records optional consent withdrawal and blocks withdrawing mandatory terms consent', async () => {
    const { token } = await registerAndLogin({ marketingConsent: true });

    const listBefore = await request(app)
      .get('/api/customer/consents')
      .set('Authorization', `Bearer ${token}`);
    expect(listBefore.status).toBe(200);
    const marketingBefore = listBefore.body.data.summary.find(
      (s: { purpose: string }) => s.purpose === 'MARKETING_COMMUNICATION'
    );
    expect(marketingBefore.currentStatus).toBe('GRANTED');

    const withdrawMarketing = await request(app)
      .post('/api/customer/consents/withdraw')
      .set('Authorization', `Bearer ${token}`)
      .send({ purpose: 'MARKETING_COMMUNICATION', reason: 'Prefer no promos' });
    expect(withdrawMarketing.status).toBe(200);

    const withdrawTerms = await request(app)
      .post('/api/customer/consents/withdraw')
      .set('Authorization', `Bearer ${token}`)
      .send({ purpose: 'TERMS_AND_CONDITIONS' });
    expect(withdrawTerms.status).toBe(400);
    expect(withdrawTerms.body.error.code).toBe('REQUIRED_CONSENT_CANNOT_WITHDRAW');
  });
});
