import { Request, Response } from 'express';
import { AdminService } from '../services/admin.service.js';
import { UserRepository } from '../repositories/user.repository.js';
import { AppointmentRepository } from '../repositories/appointment.repository.js';

const adminService = new AdminService();
const userRepo = new UserRepository();
const aptRepo = new AppointmentRepository();

export class AdminController {
  getStats(_req: Request, res: Response): void {
    const stats = adminService.getStats();
    res.status(200).json(stats);
  }

  getPendingRegistrations(_req: Request, res: Response): void {
    const pending = adminService.getPendingRegistrations();
    res.status(200).json(pending);
  }

  reviewProfessional(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      const reviewed = adminService.reviewProfessional(id as string, status, notes);
      res.status(200).json(reviewed);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  getAllUsers(_req: Request, res: Response): void {
    const users = userRepo.findAll().map(({ passwordHash: _, ...u }) => u);
    res.status(200).json(users);
  }

  toggleUserActivation(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      const updated = adminService.setUserStatus(id as string, isActive);
      const { passwordHash: _, ...safe } = updated;
      res.status(200).json(safe);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  getAllAppointments(_req: Request, res: Response): void {
    const appointments = aptRepo.findAll();
    res.status(200).json(appointments);
  }
}
