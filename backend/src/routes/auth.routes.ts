import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import {
  loginSchema,
  registerClientSchema,
  registerProfessionalSchema,
  registerClinicSchema
} from '../schemas/index.js';

const router = Router();
const controller = new AuthController();

router.post('/login', validateBody(loginSchema), (req, res) => controller.login(req, res));
router.post('/register/client', validateBody(registerClientSchema), (req, res) => controller.registerClient(req, res));
router.post('/register/professional', validateBody(registerProfessionalSchema), (req, res) => controller.registerProfessional(req, res));
router.post('/register/clinic', validateBody(registerClinicSchema), (req, res) => controller.registerClinic(req, res));
router.get('/me', authenticate, (req, res) => controller.getMe(req, res));

export default router;
