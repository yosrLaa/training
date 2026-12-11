import { store } from './database.store.js';
import { Notification, Favorite } from '../types/index.js';

export class NotificationRepository {
  findByUserId(userId: string): Notification[] {
    return store.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  create(notification: Notification): Notification {
    store.notifications.unshift(notification);
    return notification;
  }

  markAsRead(id: string): boolean {
    const notif = store.notifications.find((n) => n.id === id);
    if (notif) {
      notif.isRead = true;
      return true;
    }
    return false;
  }

  markAllAsRead(userId: string): void {
    store.notifications.forEach((n) => {
      if (n.userId === userId) {
        n.isRead = true;
      }
    });
  }
}

export class FavoriteRepository {
  findByClientId(clientId: string): Favorite[] {
    return store.favorites.filter((f) => f.clientId === clientId);
  }

  isFavorite(clientId: string, professionalId: string): boolean {
    return store.favorites.some((f) => f.clientId === clientId && f.professionalId === professionalId);
  }

  add(clientId: string, professionalId: string): Favorite {
    const existing = store.favorites.find((f) => f.clientId === clientId && f.professionalId === professionalId);
    if (existing) return existing;

    const fav: Favorite = {
      id: `fav-${Date.now()}`,
      clientId,
      professionalId,
      createdAt: new Date().toISOString(),
    };
    store.favorites.push(fav);
    return fav;
  }

  remove(clientId: string, professionalId: string): boolean {
    const index = store.favorites.findIndex((f) => f.clientId === clientId && f.professionalId === professionalId);
    if (index === -1) return false;
    store.favorites.splice(index, 1);
    return true;
  }
}
