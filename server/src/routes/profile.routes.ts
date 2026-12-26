import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import {
  getCompletionController,
  getProfileController,
  updateCompositeProfileController,
  updateEmploymentController,
  updateFinancialController,
  updatePersonalController,
} from '../controllers/profile.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  updateCompositeProfileSchema,
  updateEmploymentSchema,
  updateFinancialSchema,
  updatePersonalSchema,
} from '../validators/profile.validator.js';

const router = Router();

router.use(authenticate, authorize(ROLES.CUSTOMER));

router.get('/', getProfileController);
router.put('/', validate(updateCompositeProfileSchema), updateCompositeProfileController);
router.patch('/personal', validate(updatePersonalSchema), updatePersonalController);
router.patch('/employment', validate(updateEmploymentSchema), updateEmploymentController);
router.patch('/financial', validate(updateFinancialSchema), updateFinancialController);
router.get('/completion', getCompletionController);

export default router;
