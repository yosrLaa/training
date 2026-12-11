export type UserRole = 'ADMIN' | 'PROFESSIONAL' | 'CLINIC' | 'CLIENT';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export type ConsultationType = 'IN_PERSON' | 'VIDEO' | 'HYBRID';

export type SubscriptionTier = 'FREE' | 'STARTER' | 'PRO' | 'CLINIC_ENTERPRISE';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProfessionalCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  suggestedTheme: string;
  isActive: boolean;
}

export interface DaySchedule {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ... 6 = Saturday
  isOpen: boolean;
  openTime: string; // "09:00"
  closeTime: string; // "18:00"
  breakStart?: string; // "12:30"
  breakEnd?: string; // "13:30"
}

export interface ProfileCustomization {
  brandColor: string; // Hex color e.g. "#0284c7"
  accentColor: string; // Hex e.g. "#0f172a"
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
  title: string; // e.g. "Doctor in Dermatology" or "Certified Holistic Nutritionist"
  licenseNumber?: string;
  experienceYears: number;
  biography: string;
  qualifications: string[];
  specialties: string[];
  categories: string[]; // Category IDs or slugs
  clinicId?: string; // If affiliated or belongs to a clinic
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
  staffMemberIds: string[]; // IDs of affiliated professionals
  schedule: DaySchedule[];
  customization: ProfileCustomization;
  createdAt: string;
}

export interface ClientProfile {
  id: string;
  userId: string;
  dateOfBirth?: string;
  emergencyContact?: string;
  healthGoals?: string[];
  allergies?: string[];
  notes?: string;
  createdAt: string;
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
  appointmentDate: string; // "YYYY-MM-DD"
  startTime: string; // "10:00"
  endTime: string; // "10:45"
  durationMinutes: number;
  consultationType: ConsultationType;
  price: number;
  currency: string;
  status: AppointmentStatus;
  clientNotes?: string;
  professionalNotes?: string;
  meetingLink?: string; // Video consultation URL if applicable
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Favorite {
  id: string;
  clientId: string;
  professionalId: string;
  createdAt: string;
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

export interface Subscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  status: 'ACTIVE' | 'TRIALING' | 'CANCELLED' | 'PAST_DUE';
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export interface AuthResponse {
  token: string;
  user: Omit<User, 'passwordHash'>;
  profile?: ProfessionalProfile | Clinic | ClientProfile;
}
