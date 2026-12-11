import { store } from './database.store.js';
import { Clinic, VerificationStatus } from '../types/index.js';

export class ClinicRepository {
  findAll(): Clinic[] {
    return store.clinics;
  }

  findById(id: string): Clinic | undefined {
    return store.clinics.find((c) => c.id === id);
  }

  findByOwnerId(ownerUserId: string): Clinic | undefined {
    return store.clinics.find((c) => c.ownerUserId === ownerUserId);
  }

  findBySlug(slug: string): Clinic | undefined {
    return store.clinics.find((c) => c.slug === slug);
  }

  create(clinic: Clinic): Clinic {
    store.clinics.push(clinic);
    return clinic;
  }

  update(id: string, data: Partial<Clinic>): Clinic | undefined {
    const index = store.clinics.findIndex((c) => c.id === id);
    if (index === -1) return undefined;

    store.clinics[index] = {
      ...store.clinics[index],
      ...data,
    };
    return store.clinics[index];
  }

  updateStatus(id: string, status: VerificationStatus): Clinic | undefined {
    return this.update(id, { verificationStatus: status });
  }

  delete(id: string): boolean {
    const index = store.clinics.findIndex((c) => c.id === id);
    if (index === -1) return false;
    store.clinics.splice(index, 1);
    return true;
  }
}
