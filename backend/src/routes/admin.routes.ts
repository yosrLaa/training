import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();
const controller = new AdminController();

router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', (req, res) => controller.getStats(req, res));
router.get('/verifications', (req, res) => controller.getPendingRegistrations(req, res));
router.patch('/verifications/:id', (req, res) => controller.reviewProfessional(req, res));
router.get('/users', (req, res) => controller.getAllUsers(req, res));
router.patch('/users/:id/status', (req, res) => controller.toggleUserActivation(req, res));
router.get('/appointments', (req, res) => controller.getAllAppointments(req, res));

export default router;
