import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerClientSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phoneNumber: z.string().optional(),
});

export const registerProfessionalSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phoneNumber: z.string().optional(),
  title: z.string().min(3),
  licenseNumber: z.string().optional(),
  experienceYears: z.number().nonnegative().optional(),
  biography: z.string().min(10),
  categories: z.array(z.string()).min(1, 'Select at least one category'),
  specialties: z.array(z.string()).optional(),
  qualifications: z.array(z.string()).optional(),
  city: z.string().min(2),
  country: z.string().min(2),
  address: z.string().optional(),
});

export const registerClinicSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(2), // Clinic Director or Admin First Name
  lastName: z.string().min(2),
  clinicName: z.string().min(3),
  registrationNumber: z.string().optional(),
  description: z.string().min(15),
  phoneNumber: z.string().min(5),
  address: z.string().min(3),
  city: z.string().min(2),
  postalCode: z.string().min(2),
  country: z.string().min(2),
  website: z.string().optional(),
  specialties: z.array(z.string()).optional(),
});

export const updateCustomizationSchema = z.object({
  brandColor: z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i),
  accentColor: z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i),
  fontFamily: z.enum(['Inter', 'Plus Jakarta Sans', 'Playfair Display', 'Cabinet Grotesk']),
  themePreset: z.enum(['clinical-clean', 'warm-vitality', 'zen-wellness', 'modern-slate']),
  coverImageUrl: z.string().optional(),
  headline: z.string().min(3),
  customCss: z.string().optional(),
  layout: z.enum(['standard', 'featured-services', 'clinic-showcase']),
  highlightBadge: z.string().optional(),
});

export const serviceSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  durationMinutes: z.number().int().positive(),
  price: z.number().nonnegative(),
  currency: z.string().default('EUR'),
  consultationType: z.enum(['IN_PERSON', 'VIDEO', 'HYBRID']),
  category: z.string(),
  isActive: z.boolean().default(true),
});

export const appointmentBookingSchema = z.object({
  professionalId: z.string(),
  serviceId: z.string(),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  consultationType: z.enum(['IN_PERSON', 'VIDEO', 'HYBRID']),
  clientNotes: z.string().optional(),
  clientPhone: z.string().optional(),
});

export const appointmentStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
  cancellationReason: z.string().optional(),
  professionalNotes: z.string().optional(),
});
