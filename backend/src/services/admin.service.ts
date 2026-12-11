import { UserRepository } from '../repositories/user.repository.js';
import { ProfessionalRepository } from '../repositories/professional.repository.js';
import { ClinicRepository } from '../repositories/clinic.repository.js';
import { AppointmentRepository } from '../repositories/appointment.repository.js';
import { CategoryRepository } from '../repositories/category.repository.js';
import { NotificationRepository } from '../repositories/notification.repository.js';
import { VerificationStatus, ProfessionalCategory } from '../types/index.js';

const userRepo = new UserRepository();
const profRepo = new ProfessionalRepository();
const clinicRepo = new ClinicRepository();
const aptRepo = new AppointmentRepository();
const categoryRepo = new CategoryRepository();
const notifRepo = new NotificationRepository();

export class AdminService {
  getStats() {
    const users = userRepo.findAll();
    const professionals = profRepo.findAll();
    const clinics = clinicRepo.findAll();
    const appointments = aptRepo.findAll();

    const pendingVerifications = professionals.filter((p) => p.verificationStatus === 'PENDING').length +
      clinics.filter((c) => c.verificationStatus === 'PENDING').length;

    const totalRevenue = appointments
      .filter((a) => a.status === 'COMPLETED' || a.status === 'CONFIRMED')
      .reduce((sum, a) => sum + a.price, 0);

    const usersByRole = {
      ADMIN: users.filter((u) => u.role === 'ADMIN').length,
      PROFESSIONAL: users.filter((u) => u.role === 'PROFESSIONAL').length,
      CLINIC: users.filter((u) => u.role === 'CLINIC').length,
      CLIENT: users.filter((u) => u.role === 'CLIENT').length,
    };

    return {
      totalUsers: users.length,
      usersByRole,
      totalProfessionals: professionals.length,
      verifiedProfessionals: professionals.filter((p) => p.verificationStatus === 'VERIFIED').length,
      totalClinics: clinics.length,
      pendingVerifications,
      totalAppointments: appointments.length,
      confirmedAppointments: appointments.filter((a) => a.status === 'CONFIRMED').length,
      totalRevenue,
    };
  }

  getPendingRegistrations() {
    const profs = profRepo.findAll({ status: 'PENDING' });
    return profs.map((prof) => {
      const user = userRepo.findById(prof.userId);
      return {
        ...prof,
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        userCreatedAt: user?.createdAt,
      };
    });
  }

  reviewProfessional(professionalId: string, status: VerificationStatus, notes?: string) {
    const updated = profRepo.updateStatus(professionalId, status, notes);
    if (!updated) throw new Error('Professional not found');

    notifRepo.create({
      id: `notif-${Date.now()}`,
      userId: updated.userId,
      title: `Account Verification ${status === 'VERIFIED' ? 'Approved' : 'Status Updated'}`,
      message: status === 'VERIFIED'
        ? 'Congratulations! Your professional credentials have been approved. Your profile is now publicly discoverable.'
        : `Your registration review status is: ${status}. ${notes ? 'Feedback: ' + notes : ''}`,
      type: 'VERIFICATION_UPDATE',
      isRead: false,
      link: '/dashboard',
      createdAt: new Date().toISOString(),
    });

    return updated;
  }

  setUserStatus(userId: string, isActive: boolean) {
    const updated = userRepo.update(userId, { isActive });
    if (!updated) throw new Error('User not found');
    return updated;
  }

  createCategory(data: Omit<ProfessionalCategory, 'id'>): ProfessionalCategory {
    const newCategory: ProfessionalCategory = {
      ...data,
      id: `cat-${Date.now()}`,
    };
    return categoryRepo.create(newCategory);
  }

  updateCategory(id: string, data: Partial<ProfessionalCategory>): ProfessionalCategory {
    const updated = categoryRepo.update(id, data);
    if (!updated) throw new Error('Category not found');
    return updated;
  }
}
