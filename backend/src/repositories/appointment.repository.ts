import { store } from './database.store.js';
import { Appointment, AppointmentStatus } from '../types/index.js';

export interface AppointmentFilterOptions {
  clientId?: string;
  professionalId?: string;
  clinicId?: string;
  status?: AppointmentStatus;
  date?: string;
}

export class AppointmentRepository {
  findAll(filters?: AppointmentFilterOptions): Appointment[] {
    let list = store.appointments;

    if (filters?.clientId) {
      list = list.filter((a) => a.clientId === filters.clientId);
    }
    if (filters?.professionalId) {
      list = list.filter((a) => a.professionalId === filters.professionalId);
    }
    if (filters?.clinicId) {
      list = list.filter((a) => a.clinicId === filters.clinicId);
    }
    if (filters?.status) {
      list = list.filter((a) => a.status === filters.status);
    }
    if (filters?.date) {
      list = list.filter((a) => a.appointmentDate === filters.date);
    }

    return list.sort((a, b) => new Date(`${b.appointmentDate}T${b.startTime}`).getTime() - new Date(`${a.appointmentDate}T${a.startTime}`).getTime());
  }

  findById(id: string): Appointment | undefined {
    return store.appointments.find((a) => a.id === id);
  }

  create(appointment: Appointment): Appointment {
    store.appointments.push(appointment);
    return appointment;
  }

  update(id: string, data: Partial<Appointment>): Appointment | undefined {
    const index = store.appointments.findIndex((a) => a.id === id);
    if (index === -1) return undefined;

    store.appointments[index] = {
      ...store.appointments[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return store.appointments[index];
  }

  updateStatus(id: string, status: AppointmentStatus, cancellationReason?: string): Appointment | undefined {
    return this.update(id, {
      status,
      cancellationReason: cancellationReason || undefined,
    });
  }

  delete(id: string): boolean {
    const index = store.appointments.findIndex((a) => a.id === id);
    if (index === -1) return false;
    store.appointments.splice(index, 1);
    return true;
  }
}
