import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import profileRoutes from './profile.routes.js';
import consentRoutes from './consent.routes.js';
import publicRoutes from './public.routes.js';
import { openApiSpec } from '../docs/openapi.js';

const router = Router();

router.use('/health', healthRoutes);
router.get('/docs.json', (_req, res) => {
  res.json(openApiSpec);
});

router.use('/public', publicRoutes);
router.use('/customer/auth', authRoutes);
router.use('/customer/profile', profileRoutes);
router.use('/customer/consents', consentRoutes);

export default router;
