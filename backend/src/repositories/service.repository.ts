import { store } from './database.store.js';
import { Service } from '../types/index.js';

export class ServiceRepository {
  findAll(professionalId?: string, clinicId?: string): Service[] {
    let list = store.services;
    if (professionalId) {
      list = list.filter((s) => s.professionalId === professionalId);
    }
    if (clinicId) {
      list = list.filter((s) => s.clinicId === clinicId);
    }
    return list;
  }

  findById(id: string): Service | undefined {
    return store.services.find((s) => s.id === id);
  }

  create(service: Service): Service {
    store.services.push(service);
    return service;
  }

  update(id: string, data: Partial<Service>): Service | undefined {
    const index = store.services.findIndex((s) => s.id === id);
    if (index === -1) return undefined;

    store.services[index] = {
      ...store.services[index],
      ...data,
    };
    return store.services[index];
  }

  delete(id: string): boolean {
    const index = store.services.findIndex((s) => s.id === id);
    if (index === -1) return false;
    store.services.splice(index, 1);
    return true;
  }
}
