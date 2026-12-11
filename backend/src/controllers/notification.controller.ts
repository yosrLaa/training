import { Response } from 'express';
import { NotificationRepository } from '../repositories/notification.repository.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const notifRepo = new NotificationRepository();

export class NotificationController {
  getMyNotifications(req: AuthenticatedRequest, res: Response): void {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const list = notifRepo.findByUserId(req.user.userId);
    res.status(200).json(list);
  }

  markAsRead(req: AuthenticatedRequest, res: Response): void {
    const { id } = req.params;
    const success = notifRepo.markAsRead(id as string);
    res.status(200).json({ success });
  }

  markAllAsRead(req: AuthenticatedRequest, res: Response): void {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    notifRepo.markAllAsRead(req.user.userId);
    res.status(200).json({ success: true });
  }
}
