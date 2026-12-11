import { AppointmentRepository } from '../repositories/appointment.repository.js';
import { ProfessionalRepository } from '../repositories/professional.repository.js';
import { ServiceRepository } from '../repositories/service.repository.js';
import { UserRepository } from '../repositories/user.repository.js';
import { NotificationRepository } from '../repositories/notification.repository.js';
import { Appointment, ConsultationType, AppointmentStatus } from '../types/index.js';

const aptRepo = new AppointmentRepository();
const profRepo = new ProfessionalRepository();
const serviceRepo = new ServiceRepository();
const userRepo = new UserRepository();
const notifRepo = new NotificationRepository();

export class AppointmentService {
  getAvailableSlots(professionalId: string, dateStr: string): string[] {
    const prof = profRepo.findById(professionalId);
    if (!prof) return [];

    const date = new Date(dateStr);
    const dayOfWeek = date.getDay(); // 0 is Sunday, 1 is Monday ...

    const daySchedule = prof.schedule.find((s) => s.dayOfWeek === dayOfWeek);
    if (!daySchedule || !daySchedule.isOpen) {
      return [];
    }

    const [openH, openM] = daySchedule.openTime.split(':').map(Number);
    const [closeH, closeM] = daySchedule.closeTime.split(':').map(Number);

    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    // Break minutes
    let breakStartMinutes = -1;
    let breakEndMinutes = -1;
    if (daySchedule.breakStart && daySchedule.breakEnd) {
      const [bsh, bsm] = daySchedule.breakStart.split(':').map(Number);
      const [beh, bem] = daySchedule.breakEnd.split(':').map(Number);
      breakStartMinutes = bsh * 60 + bsm;
      breakEndMinutes = beh * 60 + bem;
    }

    // Existing active appointments on that date
    const existingAppointments = aptRepo.findAll({
      professionalId,
      date: dateStr,
    }).filter((a) => a.status !== 'CANCELLED');

    const bookedIntervals = existingAppointments.map((a) => {
      const [sh, sm] = a.startTime.split(':').map(Number);
      const [eh, em] = a.endTime.split(':').map(Number);
      return { start: sh * 60 + sm, end: eh * 60 + em };
    });

    const stepMinutes = 30; // standard interval
    const slots: string[] = [];

    for (let current = openMinutes; current + 30 <= closeMinutes; current += stepMinutes) {
      const slotEnd = current + 30;

      // Check if slot falls in break
      if (breakStartMinutes !== -1 && current < breakEndMinutes && slotEnd > breakStartMinutes) {
        continue;
      }

      // Check if overlaps with booked appointment
      const isBooked = bookedIntervals.some((b) => current < b.end && slotEnd > b.start);
      if (!isBooked) {
        const hh = Math.floor(current / 60).toString().padStart(2, '0');
        const mm = (current % 60).toString().padStart(2, '0');
        slots.push(`${hh}:${mm}`);
      }
    }

    return slots;
  }

  bookAppointment(data: {
    clientId: string;
    professionalId: string;
    serviceId: string;
    appointmentDate: string;
    startTime: string;
    consultationType: ConsultationType;
    clientNotes?: string;
    clientPhone?: string;
  }): Appointment {
    const client = userRepo.findById(data.clientId);
    if (!client) throw new Error('Client user not found');

    const prof = profRepo.findById(data.professionalId);
    if (!prof) throw new Error('Professional not found');

    const profUser = userRepo.findById(prof.userId);
    const profName = profUser ? `${profUser.firstName} ${profUser.lastName}` : prof.title;

    const service = serviceRepo.findById(data.serviceId);
    if (!service) throw new Error('Selected service not found');

    // Calculate end time
    const [sh, sm] = data.startTime.split(':').map(Number);
    const startMinutes = sh * 60 + sm;
    const endMinutes = startMinutes + service.durationMinutes;
    const eh = Math.floor(endMinutes / 60).toString().padStart(2, '0');
    const em = (endMinutes % 60).toString().padStart(2, '0');
    const endTime = `${eh}:${em}`;

    const newAppointment: Appointment = {
      id: `apt-${Date.now()}`,
      clientId: client.id,
      clientName: `${client.firstName} ${client.lastName}`,
      clientEmail: client.email,
      clientPhone: data.clientPhone || client.phoneNumber,
      professionalId: prof.id,
      professionalName: profName,
      clinicId: prof.clinicId,
      serviceId: service.id,
      serviceTitle: service.title,
      appointmentDate: data.appointmentDate,
      startTime: data.startTime,
      endTime,
      durationMinutes: service.durationMinutes,
      consultationType: data.consultationType,
      price: service.price,
      currency: service.currency,
      status: 'CONFIRMED',
      clientNotes: data.clientNotes,
      meetingLink: data.consultationType === 'VIDEO' ? `https://meet.wellnesshub.com/session-${Date.now()}` : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    aptRepo.create(newAppointment);

    // Notify Professional
    notifRepo.create({
      id: `notif-${Date.now()}-1`,
      userId: prof.userId,
      title: 'New Appointment Booked',
      message: `${newAppointment.clientName} booked "${newAppointment.serviceTitle}" on ${newAppointment.appointmentDate} at ${newAppointment.startTime}.`,
      type: 'APPOINTMENT_BOOKED',
      isRead: false,
      link: '/dashboard/appointments',
      createdAt: new Date().toISOString(),
    });

    // Notify Client
    notifRepo.create({
      id: `notif-${Date.now()}-2`,
      userId: client.id,
      title: 'Appointment Confirmed',
      message: `Your appointment with ${newAppointment.professionalName} on ${newAppointment.appointmentDate} at ${newAppointment.startTime} has been confirmed.`,
      type: 'APPOINTMENT_STATUS',
      isRead: false,
      link: '/client/appointments',
      createdAt: new Date().toISOString(),
    });

    return newAppointment;
  }

  updateStatus(appointmentId: string, status: AppointmentStatus, actorUserId: string, reason?: string): Appointment {
    const apt = aptRepo.findById(appointmentId);
    if (!apt) throw new Error('Appointment not found');

    const updated = aptRepo.updateStatus(appointmentId, status, reason);
    if (!updated) throw new Error('Failed to update status');

    const prof = profRepo.findById(updated.professionalId);

    // Notify other party
    if (prof && prof.userId === actorUserId) {
      // Professional modified it -> notify client
      notifRepo.create({
        id: `notif-${Date.now()}`,
        userId: updated.clientId,
        title: `Appointment ${status}`,
        message: `Your appointment for ${updated.serviceTitle} on ${updated.appointmentDate} has been ${status.toLowerCase()}.${reason ? ' Reason: ' + reason : ''}`,
        type: 'APPOINTMENT_STATUS',
        isRead: false,
        link: '/client/appointments',
        createdAt: new Date().toISOString(),
      });
    } else {
      // Client modified it -> notify professional
      if (prof) {
        notifRepo.create({
          id: `notif-${Date.now()}`,
          userId: prof.userId,
          title: `Appointment ${status}`,
          message: `${updated.clientName} marked appointment on ${updated.appointmentDate} as ${status.toLowerCase()}.${reason ? ' Note: ' + reason : ''}`,
          type: 'APPOINTMENT_STATUS',
          isRead: false,
          link: '/dashboard/appointments',
          createdAt: new Date().toISOString(),
        });
      }
    }

    return updated;
  }

  getProfessionalAppointments(professionalUserId: string) {
    const prof = profRepo.findByUserId(professionalUserId);
    if (!prof) return [];
    return aptRepo.findAll({ professionalId: prof.id });
  }

  getClientAppointments(clientId: string) {
    return aptRepo.findAll({ clientId });
  }
}
