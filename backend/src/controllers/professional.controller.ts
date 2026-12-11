import { Request, Response } from 'express';
import { ProfessionalService } from '../services/professional.service.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const profService = new ProfessionalService();

export class ProfessionalController {
  getPublicList(req: Request, res: Response): void {
    const { category, city, query } = req.query;
    const list = profService.getPublicList({
      category: category as string,
      city: city as string,
      query: query as string,
    });
    res.status(200).json(list);
  }

  getBySlug(req: Request, res: Response): void {
    const { slug } = req.params;
    const detail = profService.getPublicDetailBySlug(slug as string);
    if (!detail) {
      res.status(404).json({ error: 'Professional profile not found' });
      return;
    }
    res.status(200).json(detail);
  }

  getMyProfile(req: AuthenticatedRequest, res: Response): void {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const profile = profService.getProfileByUserId(req.user.userId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    res.status(200).json(profile);
  }

  updateCustomization(req: AuthenticatedRequest, res: Response): void {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      const updated = profService.updateCustomization(req.user.userId, req.body);
      res.status(200).json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  updateProfileDetails(req: AuthenticatedRequest, res: Response): void {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      const updated = profService.updateProfileDetails(req.user.userId, req.body);
      res.status(200).json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  updateSchedule(req: AuthenticatedRequest, res: Response): void {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      const updated = profService.updateSchedule(req.user.userId, req.body.schedule);
      res.status(200).json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }
}
