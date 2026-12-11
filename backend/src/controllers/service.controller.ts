import { Request, Response } from 'express';
import { ServiceRepository } from '../repositories/service.repository.js';
import { ProfessionalRepository } from '../repositories/professional.repository.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';
import { Service } from '../types/index.js';

const serviceRepo = new ServiceRepository();
const profRepo = new ProfessionalRepository();

export class ServiceController {
  getByProfessional(req: Request, res: Response): void {
    const { professionalId } = req.params;
    const services = serviceRepo.findAll(professionalId as string);
    res.status(200).json(services);
  }

  create(req: AuthenticatedRequest, res: Response): void {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const prof = profRepo.findByUserId(req.user.userId);
      if (!prof) {
        res.status(403).json({ error: 'Only professionals can create services.' });
        return;
      }

      const slug = req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const newService: Service = {
        id: `serv-${Date.now()}`,
        professionalId: prof.id,
        clinicId: prof.clinicId,
        slug,
        createdAt: new Date().toISOString(),
        ...req.body,
      };

      serviceRepo.create(newService);
      res.status(201).json(newService);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  update(req: AuthenticatedRequest, res: Response): void {
    try {
      const { id } = req.params;
      const updated = serviceRepo.update(id as string, req.body);
      if (!updated) {
        res.status(404).json({ error: 'Service not found' });
        return;
      }
      res.status(200).json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  delete(req: AuthenticatedRequest, res: Response): void {
    const { id } = req.params;
    const success = serviceRepo.delete(id as string);
    if (!success) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Service deleted' });
  }
}
