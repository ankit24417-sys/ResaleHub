'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getFirstTouchAttribution } from '@/lib/analytics';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller' | 'franchisor' | 'consultant' | 'admin';
  company?: string;
  phone?: string;
  isVerified?: boolean;
  emailVerified?: boolean;
  netWorth?: number;
  liquidCapital?: number;
}

export function getWorkspaceHomeForRole(role?: User['role'] | string): string {
  switch (role) {
    case 'seller':
      return '/seller/offers';
    case 'franchisor':
      return '/franchisor/dashboard';
    case 'consultant':
      return '/consultant/dashboard';
    case 'admin':
      return '/admin';
    case 'buyer':
    default:
      return '/#listings-grid';
  }
}

export function getWorkspaceLabelForRole(role?: User['role'] | string): string {
  switch (role) {
    case 'seller':
      return 'Seller Console';
    case 'franchisor':
      return 'Transfer Pipeline';
    case 'consultant':
      return 'Advisor Portal';
    case 'admin':
      return 'Admin Panel';
    case 'buyer':
    default:
      return 'Active Resales';
  }
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: User; message?: string }>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    role?: string;
    company?: string;
    phone?: string;
    netWorth?: number;
    liquidCapital?: number;
  }) => Promise<{ success: boolean; user?: User; message?: string }>;
  updateUser: (partial: Partial<User>) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE = '/api';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Purge any legacy client-stored session artifacts from earlier versions.
        if (typeof window !== 'undefined') {
          localStorage.removeItem('resalehub_token');
          localStorage.removeItem('resalehub_user');
        }

        const res = await fetch(`${API_BASE}/auth/session`, {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.success && data.isAuthenticated && data.user) {
            setUser(data.user);
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Failed to restore auth state:', err);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Login failed.' };
      }

      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, message: 'Network error connecting to auth server.' };
    }
  };

  const register = async (formData: {
    name: string;
    email: string;
    password: string;
    role?: string;
    company?: string;
    phone?: string;
    netWorth?: number;
    liquidCapital?: number;
  }) => {
    try {
      const attr = getFirstTouchAttribution();
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          utmSource: attr.utmSource,
          utmMedium: attr.utmMedium,
          utmCampaign: attr.utmCampaign,
          referrerDomain: attr.referrerDomain,
          landingPath: attr.landingPath,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Registration failed.' };
      }

      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      console.error('Registration error:', err);
      return { success: false, message: 'Network error connecting to auth server.' };
    }
  };

  const updateUser = (partial: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, ...partial };
    });
  };

  const logout = async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Ignore network failures during logout cleanup; local state still clears.
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        updateUser,
        logout,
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
