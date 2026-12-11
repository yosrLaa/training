import { Router } from 'express';
import { ProfessionalController } from '../controllers/professional.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { updateCustomizationSchema } from '../schemas/index.js';

const router = Router();
const controller = new ProfessionalController();

// Public discovery
router.get('/public', (req, res) => controller.getPublicList(req, res));
router.get('/public/:slug', (req, res) => controller.getBySlug(req, res));

// Authenticated professional self-management
router.get('/me', authenticate, requireRole('PROFESSIONAL'), (req, res) => controller.getMyProfile(req, res));
router.put('/me/customization', authenticate, requireRole('PROFESSIONAL'), validateBody(updateCustomizationSchema), (req, res) => controller.updateCustomization(req, res));
router.put('/me/details', authenticate, requireRole('PROFESSIONAL'), (req, res) => controller.updateProfileDetails(req, res));
router.put('/me/schedule', authenticate, requireRole('PROFESSIONAL'), (req, res) => controller.updateSchedule(req, res));

export default router;
