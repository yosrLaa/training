import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();
const controller = new CategoryController();

router.get('/', (req, res) => controller.getAll(req, res));
router.post('/', authenticate, requireRole('ADMIN'), (req, res) => controller.create(req, res));
router.put('/:id', authenticate, requireRole('ADMIN'), (req, res) => controller.update(req, res));

export default router;
