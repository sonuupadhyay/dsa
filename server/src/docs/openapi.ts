export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'NSC Customer Platform API',
    version: '1.0.0',
    description:
      'Multi-Lender DSA Customer Website & Portal API for Namah Siddham Corporation Private Limited (Bhopal, MP, India). Phase 1: Health, Auth, OTP, Sessions, Profile, Consents.',
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      refreshCookie: { type: 'apiKey', in: 'cookie', name: 'nsc_refresh_token' },
    },
  },
  paths: {
    '/health': { get: { summary: 'Service and MongoDB health check', tags: ['System'] } },
    '/customer/auth/register': { post: { summary: 'Register customer account', tags: ['Auth'] } },
    '/customer/auth/login': { post: { summary: 'Password login', tags: ['Auth'] } },
    '/customer/auth/request-otp': { post: { summary: 'Request OTP code', tags: ['Auth'] } },
    '/customer/auth/verify-otp': { post: { summary: 'Verify OTP code / OTP login', tags: ['Auth'] } },
    '/customer/auth/refresh-token': { post: { summary: 'Rotate refresh token', tags: ['Auth'] } },
    '/customer/auth/logout': { post: { summary: 'Logout current session', tags: ['Auth'] } },
    '/customer/auth/logout-all': { post: { summary: 'Revoke all other sessions', tags: ['Auth'], security: [{ bearerAuth: [] }] } },
    '/customer/auth/forgot-password': { post: { summary: 'Request password reset OTP', tags: ['Auth'] } },
    '/customer/auth/reset-password': { post: { summary: 'Reset password using OTP', tags: ['Auth'] } },
    '/customer/auth/change-password': { post: { summary: 'Change authenticated password', tags: ['Auth'], security: [{ bearerAuth: [] }] } },
    '/customer/auth/me': { get: { summary: 'Get authenticated customer summary', tags: ['Auth'], security: [{ bearerAuth: [] }] } },
    '/customer/auth/sessions': { get: { summary: 'List active sessions', tags: ['Auth'], security: [{ bearerAuth: [] }] } },
    '/customer/auth/sessions/{sessionId}': { delete: { summary: 'Revoke a specific session', tags: ['Auth'], security: [{ bearerAuth: [] }] } },
    '/customer/auth/login-history': { get: { summary: 'List login history', tags: ['Auth'], security: [{ bearerAuth: [] }] } },
    '/customer/profile': {
      get: { summary: 'Get full customer profile and completion score', tags: ['Profile'], security: [{ bearerAuth: [] }] },
      put: { summary: 'Update composite customer profile', tags: ['Profile'], security: [{ bearerAuth: [] }] },
    },
    '/customer/profile/personal': { patch: { summary: 'Update personal info & addresses', tags: ['Profile'], security: [{ bearerAuth: [] }] } },
    '/customer/profile/employment': { patch: { summary: 'Update employment details', tags: ['Profile'], security: [{ bearerAuth: [] }] } },
    '/customer/profile/financial': { patch: { summary: 'Update financial details & masked bank info', tags: ['Profile'], security: [{ bearerAuth: [] }] } },
    '/customer/profile/completion': { get: { summary: 'Get weighted profile completion breakdown', tags: ['Profile'], security: [{ bearerAuth: [] }] } },
    '/customer/consents': {
      get: { summary: 'List customer consent summary and audit history', tags: ['Consents'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Record granted consent', tags: ['Consents'], security: [{ bearerAuth: [] }] },
    },
    '/customer/consents/withdraw': { post: { summary: 'Withdraw optional consent', tags: ['Consents'], security: [{ bearerAuth: [] }] } },
  },
};
