import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const authService = new AuthService();

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.status(200).json(result);
    } catch (err) {
      res.status(401).json({ error: (err as Error).message });
    }
  }

  async registerClient(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.registerClient(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  async registerProfessional(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.registerProfessional(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  async registerClinic(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.registerClinic(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  async getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      const result = authService.getCurrentUser(req.user.userId);
      res.status(200).json(result);
    } catch (err) {
      res.status(404).json({ error: (err as Error).message });
    }
  }
}
