import { store } from './database.store.js';
import { ProfessionalCategory } from '../types/index.js';

export class CategoryRepository {
  findAll(): ProfessionalCategory[] {
    return store.categories.filter((c) => c.isActive);
  }

  findAllAdmin(): ProfessionalCategory[] {
    return store.categories;
  }

  findById(id: string): ProfessionalCategory | undefined {
    return store.categories.find((c) => c.id === id);
  }

  findBySlug(slug: string): ProfessionalCategory | undefined {
    return store.categories.find((c) => c.slug === slug);
  }

  create(category: ProfessionalCategory): ProfessionalCategory {
    store.categories.push(category);
    return category;
  }

  update(id: string, data: Partial<ProfessionalCategory>): ProfessionalCategory | undefined {
    const index = store.categories.findIndex((c) => c.id === id);
    if (index === -1) return undefined;

    store.categories[index] = {
      ...store.categories[index],
      ...data,
    };
    return store.categories[index];
  }

  delete(id: string): boolean {
    const index = store.categories.findIndex((c) => c.id === id);
    if (index === -1) return false;
    store.categories.splice(index, 1);
    return true;
  }
}
