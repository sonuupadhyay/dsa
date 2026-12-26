import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import {
  grantConsentController,
  listConsentsController,
  withdrawConsentController,
} from '../controllers/consent.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  grantConsentSchema,
  withdrawConsentSchema,
} from '../validators/consent.validator.js';

const router = Router();

router.use(authenticate, authorize(ROLES.CUSTOMER));

router.get('/', listConsentsController);
router.post('/', validate(grantConsentSchema), grantConsentController);
router.post('/withdraw', validate(withdrawConsentSchema), withdrawConsentController);

export default router;
