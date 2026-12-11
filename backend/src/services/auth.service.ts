import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/user.repository.js';
import { ProfessionalRepository } from '../repositories/professional.repository.js';
import { ClinicRepository } from '../repositories/clinic.repository.js';
import { generateToken } from '../config/jwt.js';
import {
  User,
  ProfessionalProfile,
  Clinic,
  AuthResponse,
  DaySchedule
} from '../types/index.js';

const userRepo = new UserRepository();
const profRepo = new ProfessionalRepository();
const clinicRepo = new ClinicRepository();

const defaultSchedule: DaySchedule[] = [
  { dayOfWeek: 1, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:30', breakEnd: '13:30' },
  { dayOfWeek: 2, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:30', breakEnd: '13:30' },
  { dayOfWeek: 3, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:30', breakEnd: '13:30' },
  { dayOfWeek: 4, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:30', breakEnd: '13:30' },
  { dayOfWeek: 5, isOpen: true, openTime: '09:00', closeTime: '17:00', breakStart: '12:30', breakEnd: '13:30' },
  { dayOfWeek: 6, isOpen: false, openTime: '09:00', closeTime: '13:00' },
  { dayOfWeek: 0, isOpen: false, openTime: '09:00', closeTime: '18:00' },
];

export class AuthService {
  async login(email: string, passwordPlain: string): Promise<AuthResponse> {
    const user = userRepo.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('Your account has been deactivated. Please contact support.');
    }

    const isMatch = await bcrypt.compare(passwordPlain, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    let profile: ProfessionalProfile | Clinic | undefined;
    if (user.role === 'PROFESSIONAL') {
      profile = profRepo.findByUserId(user.id);
    } else if (user.role === 'CLINIC') {
      profile = clinicRepo.findByOwnerId(user.id);
    }

    const { passwordHash: _, ...safeUser } = user;
    return {
      token,
      user: safeUser,
      profile,
    };
  }

  async registerClient(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  }): Promise<AuthResponse> {
    if (userRepo.findByEmail(data.email)) {
      throw new Error('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const now = new Date().toISOString();

    const newUser: User = {
      id: `user-${Date.now()}`,
      email: data.email,
      passwordHash,
      role: 'CLIENT',
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    userRepo.create(newUser);

    const token = generateToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    const { passwordHash: _, ...safeUser } = newUser;
    return { token, user: safeUser };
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
  }): Promise<AuthResponse> {
    if (userRepo.findByEmail(data.email)) {
      throw new Error('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const now = new Date().toISOString();
    const userId = `user-${Date.now()}`;

    const newUser: User = {
      id: userId,
      email: data.email,
      passwordHash,
      role: 'PROFESSIONAL',
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    userRepo.create(newUser);

    // Slug generation
    const slugBase = `${data.firstName}-${data.lastName}-${data.title}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;

    const newProfile: ProfessionalProfile = {
      id: `prof-${Date.now()}`,
      userId,
      slug,
      title: data.title,
      licenseNumber: data.licenseNumber,
      experienceYears: data.experienceYears || 1,
      biography: data.biography,
      qualifications: data.qualifications || [],
      specialties: data.specialties || [],
      categories: data.categories,
      verificationStatus: 'PENDING', // requires platform admin validation
      address: data.address,
      city: data.city,
      country: data.country,
      rating: 5.0,
      reviewCount: 0,
      isAcceptingNewClients: true,
      schedule: defaultSchedule,
      customization: {
        brandColor: '#0284c7',
        accentColor: '#0f172a',
        fontFamily: 'Plus Jakarta Sans',
        themePreset: 'clinical-clean',
        headline: data.title,
        layout: 'standard',
      },
      socialLinks: {},
      createdAt: now,
      updatedAt: now,
    };

    profRepo.create(newProfile);

    const token = generateToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    const { passwordHash: _, ...safeUser } = newUser;
    return { token, user: safeUser, profile: newProfile };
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
  }): Promise<AuthResponse> {
    if (userRepo.findByEmail(data.email)) {
      throw new Error('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const now = new Date().toISOString();
    const userId = `user-${Date.now()}`;

    const newUser: User = {
      id: userId,
      email: data.email,
      passwordHash,
      role: 'CLINIC',
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    userRepo.create(newUser);

    const slug = `${data.clinicName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    const newClinic: Clinic = {
      id: `clinic-${Date.now()}`,
      ownerUserId: userId,
      name: data.clinicName,
      slug,
      registrationNumber: data.registrationNumber,
      description: data.description,
      address: data.address,
      city: data.city,
      postalCode: data.postalCode,
      country: data.country,
      phoneNumber: data.phoneNumber,
      email: data.email,
      website: data.website,
      specialties: data.specialties || [],
      verificationStatus: 'PENDING',
      staffMemberIds: [],
      schedule: defaultSchedule,
      customization: {
        brandColor: '#0f766e',
        accentColor: '#134e4a',
        fontFamily: 'Cabinet Grotesk',
        themePreset: 'modern-slate',
        headline: data.clinicName,
        layout: 'clinic-showcase',
      },
      createdAt: now,
    };

    clinicRepo.create(newClinic);

    const token = generateToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    const { passwordHash: _, ...safeUser } = newUser;
    return { token, user: safeUser, profile: newClinic };
  }

  getCurrentUser(userId: string): AuthResponse {
    const user = userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    let profile: ProfessionalProfile | Clinic | undefined;
    if (user.role === 'PROFESSIONAL') {
      profile = profRepo.findByUserId(user.id);
    } else if (user.role === 'CLINIC') {
      profile = clinicRepo.findByOwnerId(user.id);
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const { passwordHash: _, ...safeUser } = user;
    return { token, user: safeUser, profile };
  }
}
