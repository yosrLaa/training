export type UserRole = 'ADMIN' | 'PROFESSIONAL' | 'CLINIC' | 'CLIENT';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export type ConsultationType = 'IN_PERSON' | 'VIDEO' | 'HYBRID';
export type SubscriptionTier = 'FREE' | 'STARTER' | 'PRO' | 'CLINIC_ENTERPRISE';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface DaySchedule {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface ProfileCustomization {
  brandColor: string;
  accentColor: string;
  fontFamily: 'Inter' | 'Plus Jakarta Sans' | 'Playfair Display' | 'Cabinet Grotesk';
  themePreset: 'clinical-clean' | 'warm-vitality' | 'zen-wellness' | 'modern-slate';
  coverImageUrl?: string;
  headline: string;
  customCss?: string;
  layout: 'standard' | 'featured-services' | 'clinic-showcase';
  highlightBadge?: string;
}

export interface SocialLinks {
  website?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  twitter?: string;
}

export interface Service {
  id: string;
  professionalId: string;
  clinicId?: string;
  title: string;
  slug: string;
  description: string;
  durationMinutes: number;
  price: number;
  currency: string;
  consultationType: ConsultationType;
  category: string;
  isActive: boolean;
  createdAt: string;
}

export interface ProfessionalProfile {
  id: string;
  userId: string;
  slug: string;
  title: string;
  licenseNumber?: string;
  experienceYears: number;
  biography: string;
  qualifications: string[];
  specialties: string[];
  categories: string[];
  clinicId?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  address?: string;
  city: string;
  postalCode?: string;
  country: string;
  rating: number;
  reviewCount: number;
  isAcceptingNewClients: boolean;
  schedule: DaySchedule[];
  customization: ProfileCustomization;
  socialLinks: SocialLinks;
  createdAt: string;
  updatedAt: string;
  // Augmented fields from API
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  services?: Service[];
}

export interface Clinic {
  id: string;
  ownerUserId: string;
  name: string;
  slug: string;
  registrationNumber?: string;
  description: string;
  logoUrl?: string;
  coverImageUrl?: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phoneNumber: string;
  email: string;
  website?: string;
  specialties: string[];
  verificationStatus: VerificationStatus;
  staffMemberIds: string[];
  schedule: DaySchedule[];
  customization: ProfileCustomization;
  createdAt: string;
}

export interface ProfessionalCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  suggestedTheme: string;
  isActive: boolean;
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  professionalId: string;
  professionalName: string;
  clinicId?: string;
  serviceId: string;
  serviceTitle: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  consultationType: ConsultationType;
  price: number;
  currency: string;
  status: AppointmentStatus;
  clientNotes?: string;
  professionalNotes?: string;
  meetingLink?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'APPOINTMENT_BOOKED' | 'APPOINTMENT_STATUS' | 'VERIFICATION_UPDATE' | 'SYSTEM';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  profile?: ProfessionalProfile | Clinic | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
