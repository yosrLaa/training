import { Request, Response } from 'express';
import { CategoryRepository } from '../repositories/category.repository.js';
import { AdminService } from '../services/admin.service.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const categoryRepo = new CategoryRepository();
const adminService = new AdminService();

export class CategoryController {
  getAll(_req: Request, res: Response): void {
    const categories = categoryRepo.findAll();
    res.status(200).json(categories);
  }

  create(req: AuthenticatedRequest, res: Response): void {
    try {
      const created = adminService.createCategory(req.body);
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }

  update(req: AuthenticatedRequest, res: Response): void {
    try {
      const { id } = req.params;
      const updated = adminService.updateCategory(id as string, req.body);
      res.status(200).json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }
}
