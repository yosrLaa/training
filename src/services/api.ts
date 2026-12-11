import type {
  User,
  ProfessionalProfile,
  Clinic,
  ProfessionalCategory,
  Service,
  Appointment,
  Notification,
  ProfileCustomization,
  DaySchedule,
  VerificationStatus,
  AppointmentStatus,
  ConsultationType
} from '../types/index.js';

const API_BASE_URL = 'http://localhost:5000/api';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('wellness_auth_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
    }

    return data;
  }

  // --- Auth ---
  async login(email: string, password: string): Promise<{ token: string; user: User; profile?: ProfessionalProfile | Clinic }> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async registerClient(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  }): Promise<{ token: string; user: User }> {
    return this.request('/auth/register/client', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async registerProfessional(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    title: string;
    licenseNumber?: string;
    experienceYears?: number;
    biography: string;
    categories: string[];
    specialties?: string[];
    qualifications?: string[];
    city: string;
    country: string;
    address?: string;
  }): Promise<{ token: string; user: User; profile: ProfessionalProfile }> {
    return this.request('/auth/register/professional', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async registerClinic(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    clinicName: string;
    registrationNumber?: string;
    description: string;
    phoneNumber: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
    website?: string;
    specialties?: string[];
  }): Promise<{ token: string; user: User; profile: Clinic }> {
    return this.request('/auth/register/clinic', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMe(): Promise<{ token: string; user: User; profile?: ProfessionalProfile | Clinic }> {
    return this.request('/auth/me');
  }

  // --- Categories ---
  async getCategories(): Promise<ProfessionalCategory[]> {
    return this.request('/categories');
  }

  // --- Professionals ---
  async getPublicProfessionals(filters?: { category?: string; city?: string; query?: string }): Promise<ProfessionalProfile[]> {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.city) params.append('city', filters.city);
    if (filters?.query) params.append('query', filters.query);

    const qs = params.toString();
    return this.request(`/professionals/public${qs ? `?${qs}` : ''}`);
  }

  async getProfessionalBySlug(slug: string): Promise<{
    profile: ProfessionalProfile;
    user: User;
    services: Service[];
    clinic?: Clinic;
  }> {
    return this.request(`/professionals/public/${slug}`);
  }

  async getMyProfessionalProfile(): Promise<ProfessionalProfile> {
    return this.request('/professionals/me');
  }

  async updateCustomization(customization: ProfileCustomization): Promise<ProfessionalProfile> {
    return this.request('/professionals/me/customization', {
      method: 'PUT',
      body: JSON.stringify(customization),
    });
  }

  async updateProfessionalDetails(data: Partial<ProfessionalProfile>): Promise<ProfessionalProfile> {
    return this.request('/professionals/me/details', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateSchedule(schedule: DaySchedule[]): Promise<ProfessionalProfile> {
    return this.request('/professionals/me/schedule', {
      method: 'PUT',
      body: JSON.stringify({ schedule }),
    });
  }

  // --- Services ---
  async getServicesByProfessional(professionalId: string): Promise<Service[]> {
    return this.request(`/services/professional/${professionalId}`);
  }

  async createService(data: Omit<Service, 'id' | 'professionalId' | 'slug' | 'createdAt'>): Promise<Service> {
    return this.request('/services', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateService(id: string, data: Partial<Service>): Promise<Service> {
    return this.request(`/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteService(id: string): Promise<{ success: boolean }> {
    return this.request(`/services/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Appointments ---
  async getAvailableSlots(professionalId: string, date: string): Promise<{ slots: string[] }> {
    return this.request(`/appointments/available-slots?professionalId=${professionalId}&date=${date}`);
  }

  async bookAppointment(data: {
    professionalId: string;
    serviceId: string;
    appointmentDate: string;
    startTime: string;
    consultationType: ConsultationType;
    clientNotes?: string;
    clientPhone?: string;
  }): Promise<Appointment> {
    return this.request('/appointments/book', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMyAppointments(): Promise<Appointment[]> {
    return this.request('/appointments/my');
  }

  async updateAppointmentStatus(id: string, status: AppointmentStatus, cancellationReason?: string): Promise<Appointment> {
    return this.request(`/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, cancellationReason }),
    });
  }

  // --- Admin ---
  async getAdminStats(): Promise<{
    totalUsers: number;
    usersByRole: Record<string, number>;
    totalProfessionals: number;
    verifiedProfessionals: number;
    totalClinics: number;
    pendingVerifications: number;
    totalAppointments: number;
    confirmedAppointments: number;
    totalRevenue: number;
  }> {
    return this.request('/admin/stats');
  }

  async getAdminVerifications(): Promise<(ProfessionalProfile & { email: string; userCreatedAt: string })[]> {
    return this.request('/admin/verifications');
  }

  async reviewProfessional(id: string, status: VerificationStatus, notes?: string): Promise<ProfessionalProfile> {
    return this.request(`/admin/verifications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    });
  }

  async getAllUsers(): Promise<User[]> {
    return this.request('/admin/users');
  }

  async toggleUserStatus(id: string, isActive: boolean): Promise<User> {
    return this.request(`/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async getAllAppointments(): Promise<Appointment[]> {
    return this.request('/admin/appointments');
  }

  // --- Notifications ---
  async getNotifications(): Promise<Notification[]> {
    return this.request('/notifications');
  }

  async markNotificationRead(id: string): Promise<{ success: boolean }> {
    return this.request(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }
}

export const api = new ApiClient();
