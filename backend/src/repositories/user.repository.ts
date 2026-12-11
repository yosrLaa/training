import { store } from './database.store.js';
import { User } from '../types/index.js';

export class UserRepository {
  findAll(): User[] {
    return store.users;
  }

  findById(id: string): User | undefined {
    return store.users.find((u) => u.id === id);
  }

  findByEmail(email: string): User | undefined {
    return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  create(user: User): User {
    store.users.push(user);
    return user;
  }

  update(id: string, data: Partial<User>): User | undefined {
    const index = store.users.findIndex((u) => u.id === id);
    if (index === -1) return undefined;

    store.users[index] = {
      ...store.users[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return store.users[index];
  }

  delete(id: string): boolean {
    const index = store.users.findIndex((u) => u.id === id);
    if (index === -1) return false;
    store.users.splice(index, 1);
    return true;
  }
}
