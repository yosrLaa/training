import { store } from './database.store.js';
import { ProfessionalProfile, VerificationStatus } from '../types/index.js';

export interface ProfessionalFilterOptions {
  category?: string;
  city?: string;
  query?: string;
  status?: VerificationStatus;
  minPrice?: number;
  maxPrice?: number;
}

export class ProfessionalRepository {
  findAll(filters?: ProfessionalFilterOptions): ProfessionalProfile[] {
    let result = store.professionals;

    if (filters?.status) {
      result = result.filter((p) => p.verificationStatus === filters.status);
    }

    if (filters?.category) {
      result = result.filter((p) =>
        p.categories.some((c) => c.toLowerCase() === filters.category!.toLowerCase())
      );
    }

    if (filters?.city) {
      result = result.filter((p) =>
        p.city.toLowerCase().includes(filters.city!.toLowerCase())
      );
    }

    if (filters?.query) {
      const q = filters.query.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.biography.toLowerCase().includes(q) ||
          p.specialties.some((s) => s.toLowerCase().includes(q))
      );
    }

    return result;
  }

  findById(id: string): ProfessionalProfile | undefined {
    return store.professionals.find((p) => p.id === id);
  }

  findByUserId(userId: string): ProfessionalProfile | undefined {
    return store.professionals.find((p) => p.userId === userId);
  }

  findBySlug(slug: string): ProfessionalProfile | undefined {
    return store.professionals.find((p) => p.slug === slug);
  }

  create(profile: ProfessionalProfile): ProfessionalProfile {
    store.professionals.push(profile);
    return profile;
  }

  update(id: string, data: Partial<ProfessionalProfile>): ProfessionalProfile | undefined {
    const index = store.professionals.findIndex((p) => p.id === id);
    if (index === -1) return undefined;

    store.professionals[index] = {
      ...store.professionals[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return store.professionals[index];
  }

  updateStatus(id: string, status: VerificationStatus, notes?: string): ProfessionalProfile | undefined {
    return this.update(id, { verificationStatus: status, verificationNotes: notes });
  }

  delete(id: string): boolean {
    const index = store.professionals.findIndex((p) => p.id === id);
    if (index === -1) return false;
    store.professionals.splice(index, 1);
    return true;
  }
}
