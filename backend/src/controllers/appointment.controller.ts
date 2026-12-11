import { Request, Response } from 'express';
import { AppointmentService } from '../services/appointment.service.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const aptService = new AppointmentService();

export class AppointmentController {
  getAvailableSlots(req: Request, res: Response): void {
    const { professionalId, date } = req.query;
    if (!professionalId || !date) {
      res.status(400).json({ error: 'professionalId and date parameters are required' });
      return;
    }
    const slots = aptService.getAvailableSlots(professionalId as string, date as string);
    res.status(200).json({ slots });
  }

  book(req: AuthenticatedRequest, res: Response): void {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const appointment = aptService.bookAppointment({
        clientId: req.user.userId,
        ...req.body,
      });

      res.status(201).json(appointment);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  getMyAppointments(req: AuthenticatedRequest, res: Response): void {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (req.user.role === 'PROFESSIONAL') {
      const appointments = aptService.getProfessionalAppointments(req.user.userId);
      res.status(200).json(appointments);
    } else {
      const appointments = aptService.getClientAppointments(req.user.userId);
      res.status(200).json(appointments);
    }
  }

  updateStatus(req: AuthenticatedRequest, res: Response): void {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      const { id } = req.params;
      const { status, cancellationReason } = req.body;

      const updated = aptService.updateStatus(id as string, status, req.user.userId, cancellationReason);
      res.status(200).json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }
}
