import { ProfessionalRepository, ProfessionalFilterOptions } from '../repositories/professional.repository.js';
import { UserRepository } from '../repositories/user.repository.js';
import { ServiceRepository } from '../repositories/service.repository.js';
import { ClinicRepository } from '../repositories/clinic.repository.js';
import { ProfessionalProfile, ProfileCustomization, DaySchedule, User } from '../types/index.js';

const profRepo = new ProfessionalRepository();
const userRepo = new UserRepository();
const serviceRepo = new ServiceRepository();
const clinicRepo = new ClinicRepository();

export interface PublicProfessionalDetail {
  profile: ProfessionalProfile;
  user: Omit<User, 'passwordHash'>;
  services: ReturnType<typeof serviceRepo.findAll>;
  clinic?: ReturnType<typeof clinicRepo.findById>;
}

export class ProfessionalService {
  getPublicList(filters?: ProfessionalFilterOptions) {
    // Public directory only returns VERIFIED professionals
    const list = profRepo.findAll({
      ...filters,
      status: 'VERIFIED',
    });

    return list.map((prof) => {
      const user = userRepo.findById(prof.userId);
      const services = serviceRepo.findAll(prof.id);
      return {
        ...prof,
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        avatarUrl: user?.avatarUrl,
        services,
      };
    });
  }

  getPublicDetailBySlug(slug: string): PublicProfessionalDetail | null {
    const profile = profRepo.findBySlug(slug);
    if (!profile) return null;

    const user = userRepo.findById(profile.userId);
    if (!user) return null;

    const services = serviceRepo.findAll(profile.id).filter((s) => s.isActive);
    const clinic = profile.clinicId ? clinicRepo.findById(profile.clinicId) : undefined;

    const { passwordHash: _, ...safeUser } = user;
    return {
      profile,
      user: safeUser,
      services,
      clinic,
    };
  }

  getProfileByUserId(userId: string): ProfessionalProfile | undefined {
    return profRepo.findByUserId(userId);
  }

  updateCustomization(userId: string, customization: ProfileCustomization): ProfessionalProfile {
    const profile = profRepo.findByUserId(userId);
    if (!profile) throw new Error('Professional profile not found');

    const updated = profRepo.update(profile.id, {
      customization,
    });
    if (!updated) throw new Error('Failed to update customization');
    return updated;
  }

  updateProfileDetails(
    userId: string,
    data: Partial<Omit<ProfessionalProfile, 'id' | 'userId' | 'verificationStatus'>>
  ): ProfessionalProfile {
    const profile = profRepo.findByUserId(userId);
    if (!profile) throw new Error('Professional profile not found');

    const updated = profRepo.update(profile.id, data);
    if (!updated) throw new Error('Failed to update profile');
    return updated;
  }

  updateSchedule(userId: string, schedule: DaySchedule[]): ProfessionalProfile {
    const profile = profRepo.findByUserId(userId);
    if (!profile) throw new Error('Professional profile not found');

    const updated = profRepo.update(profile.id, { schedule });
    if (!updated) throw new Error('Failed to update schedule');
    return updated;
  }
}
