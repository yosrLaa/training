import { Router } from 'express';
import { AppointmentController } from '../controllers/appointment.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { appointmentBookingSchema, appointmentStatusSchema } from '../schemas/index.js';

const router = Router();
const controller = new AppointmentController();

router.get('/available-slots', (req, res) => controller.getAvailableSlots(req, res));
router.post('/book', authenticate, validateBody(appointmentBookingSchema), (req, res) => controller.book(req, res));
router.get('/my', authenticate, (req, res) => controller.getMyAppointments(req, res));
router.patch('/:id/status', authenticate, validateBody(appointmentStatusSchema), (req, res) => controller.updateStatus(req, res));

export default router;
