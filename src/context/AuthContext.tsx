import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, ProfessionalProfile, Clinic, UserRole } from '../types/index.js';
import { api } from '../services/api.js';

interface AuthContextType {
  user: User | null;
  profile: ProfessionalProfile | Clinic | null;
  role: UserRole | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  registerClient: (data: Parameters<typeof api.registerClient>[0]) => Promise<void>;
  registerProfessional: (data: Parameters<typeof api.registerProfessional>[0]) => Promise<void>;
  registerClinic: (data: Parameters<typeof api.registerClinic>[0]) => Promise<void>;
  logout: () => void;
  switchDemoAccount: (target: 'ADMIN' | 'DERMO' | 'NUTRITION' | 'CLINIC' | 'CLIENT' | 'PENDING') => Promise<void>;
  refreshCurrentUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfessionalProfile | Clinic | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('wellness_auth_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = async () => {
    try {
      if (token) {
        const res = await api.getMe();
        setUser(res.user);
        setProfile(res.profile || null);
      } else {
        setUser(null);
        setProfile(null);
      }
    } catch (err) {
      console.warn('Session restoration failed:', err);
      localStorage.removeItem('wellness_auth_token');
      setToken(null);
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, [token]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(email, password);
      localStorage.setItem('wellness_auth_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setProfile(res.profile || null);
    } finally {
      setIsLoading(false);
    }
  };

  const registerClient = async (data: Parameters<typeof api.registerClient>[0]) => {
    setIsLoading(true);
    try {
      const res = await api.registerClient(data);
      localStorage.setItem('wellness_auth_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const registerProfessional = async (data: Parameters<typeof api.registerProfessional>[0]) => {
    setIsLoading(true);
    try {
      const res = await api.registerProfessional(data);
      localStorage.setItem('wellness_auth_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setProfile(res.profile);
    } finally {
      setIsLoading(false);
    }
  };

  const registerClinic = async (data: Parameters<typeof api.registerClinic>[0]) => {
    setIsLoading(true);
    try {
      const res = await api.registerClinic(data);
      localStorage.setItem('wellness_auth_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setProfile(res.profile);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('wellness_auth_token');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  const switchDemoAccount = async (target: 'ADMIN' | 'DERMO' | 'NUTRITION' | 'CLINIC' | 'CLIENT' | 'PENDING') => {
    const demoCredentials: Record<string, { email: string; pass: string }> = {
      ADMIN: { email: 'admin@wellnesshub.com', pass: 'Admin123!' },
      DERMO: { email: 'dr.elena@skinclinic.com', pass: 'Password123!' },
      NUTRITION: { email: 'marcus.coach@vitality.com', pass: 'Password123!' },
      CLINIC: { email: 'contact@luminaderm.com', pass: 'Password123!' },
      CLIENT: { email: 'sophie.martin@gmail.com', pass: 'Password123!' },
      PENDING: { email: 'lucas.dermo@test.com', pass: 'Password123!' },
    };

    const targetCred = demoCredentials[target];
    if (targetCred) {
      await login(targetCred.email, targetCred.pass);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role: user ? user.role : null,
        token,
        isLoading,
        login,
        registerClient,
        registerProfessional,
        registerClinic,
        logout,
        switchDemoAccount,
        refreshCurrentUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
