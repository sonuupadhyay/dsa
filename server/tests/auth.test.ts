import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { CustomerOtp } from '../src/models/CustomerOtp.js';
import { Customer } from '../src/models/Customer.js';
import { sha256 } from '../src/utils/crypto.js';
import { OTP_PURPOSE } from '../src/constants/statuses.js';
import { setupTestDb } from './setup.js';

setupTestDb();
const app = createApp();

const validCustomer = {
  fullName: 'Rahul Sharma',
  mobile: '9876543210',
  email: 'rahul.sharma@example.com',
  dateOfBirth: '1994-05-15',
  city: 'Bhopal',
  state: 'Madhya Pradesh',
  pincode: '462001',
  password: 'StrongPassword@123',
  confirmPassword: 'StrongPassword@123',
  acceptTerms: true,
  acceptPrivacy: true,
  marketingConsent: false,
};

describe('NSC Customer Auth, OTP & Refresh Rotation API', () => {
  it('GET /api/health returns healthy database state', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database.connected).toBe(true);
  });

  it('registers customer, generates unique Customer ID, prevents duplicate registration', async () => {
    const res = await request(app)
      .post('/api/customer/auth/register')
      .send(validCustomer);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.customer.customerId).toMatch(/^NSC-CUST-\d{4}-000001$/);
    expect(res.body.data.customer.passwordHash).toBeUndefined();
    expect(res.body.data.customer.referralCode).toBeTruthy();

    // Duplicate registration rejected
    const dup = await request(app)
      .post('/api/customer/auth/register')
      .send(validCustomer);
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('ACCOUNT_EXISTS');
  });

  it('logs in with password, rotates refresh token, detects token reuse, and logs out', async () => {
    await request(app).post('/api/customer/auth/register').send(validCustomer);

    const agent = request.agent(app);
    const loginRes = await agent
      .post('/api/customer/auth/login')
      .send({ identifier: validCustomer.email, password: validCustomer.password });

    expect(loginRes.status).toBe(200);
    const accessToken = loginRes.body.data.accessToken as string;
    const cookies1 = loginRes.headers['set-cookie'] as unknown as string[];
    const refreshCookie1 = cookies1.find((c) => c.startsWith('nsc_refresh_token='))!;
    expect(refreshCookie1).toContain('HttpOnly');

    // /me succeeds with access token
    const meRes = await request(app)
      .get('/api/customer/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.customer.email).toBe(validCustomer.email);

    // Rotate refresh token
    const refreshRes = await request(app)
      .post('/api/customer/auth/refresh-token')
      .set('Cookie', [refreshCookie1]);
    expect(refreshRes.status).toBe(200);
    const cookies2 = refreshRes.headers['set-cookie'] as unknown as string[];
    const refreshCookie2 = cookies2.find((c) => c.startsWith('nsc_refresh_token='))!;
    expect(refreshCookie2).not.toBe(refreshCookie1);

    // Reuse old refresh token -> triggers family revocation
    const reuseRes = await request(app)
      .post('/api/customer/auth/refresh-token')
      .set('Cookie', [refreshCookie1]);
    expect(reuseRes.status).toBe(401);

    // New rotated token should also now be revoked due to family compromise detection
    const afterReuse = await request(app)
      .post('/api/customer/auth/refresh-token')
      .set('Cookie', [refreshCookie2]);
    expect(afterReuse.status).toBe(401);
  });

  it('verifies mobile OTP and resets password securely', async () => {
    await request(app).post('/api/customer/auth/register').send(validCustomer);

    // Seed known OTP hash directly for deterministic test verification
    const knownOtp = '482913';
    const customer = await Customer.findOne({ email: validCustomer.email });
    await CustomerOtp.updateMany({}, { $set: { consumedAt: new Date() } });
    await CustomerOtp.create({
      customer: customer!._id,
      identifier: validCustomer.mobile,
      channel: 'MOBILE',
      purpose: OTP_PURPOSE.MOBILE_VERIFY,
      otpHash: sha256(`${validCustomer.mobile}:${OTP_PURPOSE.MOBILE_VERIFY}:${knownOtp}`),
      attempts: 0,
      maxAttempts: 5,
      provider: 'test',
      expiresAt: new Date(Date.now() + 600000),
    });

    // Wrong OTP fails
    const badVerify = await request(app).post('/api/customer/auth/verify-otp').send({
      identifier: validCustomer.mobile,
      purpose: OTP_PURPOSE.MOBILE_VERIFY,
      code: '000000',
    });
    expect(badVerify.status).toBe(400);

    // Correct OTP verifies mobile, activates account, and auto-issues session tokens
    const goodVerify = await request(app).post('/api/customer/auth/verify-otp').send({
      identifier: validCustomer.mobile,
      purpose: OTP_PURPOSE.MOBILE_VERIFY,
      code: knownOtp,
    });
    expect(goodVerify.status).toBe(200);
    expect(goodVerify.body.data.customer.isMobileVerified).toBe(true);
    expect(goodVerify.body.data.customer.status).toBe('ACTIVE');
    expect(goodVerify.body.data.accessToken).toBeTruthy();
    const verifyCookies = goodVerify.headers['set-cookie'] as unknown as string[];
    expect(verifyCookies.some((c) => c.startsWith('nsc_refresh_token='))).toBe(true);

    // Password reset OTP flow
    const resetCode = '739154';
    await CustomerOtp.create({
      customer: customer!._id,
      identifier: validCustomer.email,
      channel: 'EMAIL',
      purpose: OTP_PURPOSE.PASSWORD_RESET,
      otpHash: sha256(`${validCustomer.email}:${OTP_PURPOSE.PASSWORD_RESET}:${resetCode}`),
      attempts: 0,
      maxAttempts: 5,
      provider: 'test',
      expiresAt: new Date(Date.now() + 600000),
    });

    const resetRes = await request(app).post('/api/customer/auth/reset-password').send({
      identifier: validCustomer.email,
      code: resetCode,
      newPassword: 'NewStrongPassword@456',
      confirmPassword: 'NewStrongPassword@456',
    });
    expect(resetRes.status).toBe(200);

    // Old password fails, new password works
    const oldLogin = await request(app).post('/api/customer/auth/login').send({
      identifier: validCustomer.email,
      password: validCustomer.password,
    });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app).post('/api/customer/auth/login').send({
      identifier: validCustomer.email,
      password: 'NewStrongPassword@456',
    });
    expect(newLogin.status).toBe(200);
  });
});
