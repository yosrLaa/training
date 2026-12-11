import { Router } from 'express';
import { ServiceController } from '../controllers/service.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { serviceSchema } from '../schemas/index.js';

const router = Router();
const controller = new ServiceController();

router.get('/professional/:professionalId', (req, res) => controller.getByProfessional(req, res));
router.post('/', authenticate, requireRole('PROFESSIONAL', 'CLINIC'), validateBody(serviceSchema), (req, res) => controller.create(req, res));
router.put('/:id', authenticate, requireRole('PROFESSIONAL', 'CLINIC'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticate, requireRole('PROFESSIONAL', 'CLINIC'), (req, res) => controller.delete(req, res));

export default router;
