import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();
const controller = new NotificationController();

router.use(authenticate);

router.get('/', (req, res) => controller.getMyNotifications(req, res));
router.patch('/:id/read', (req, res) => controller.markAsRead(req, res));
router.patch('/read-all', (req, res) => controller.markAllAsRead(req, res));

export default router;
