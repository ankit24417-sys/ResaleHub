import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { User, UserRole } from '@/types';
import { apiFetch, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '@/lib/api';

interface AuthResult {
  success: boolean;
  user?: User;
  message?: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  company?: string;
  phone?: string;
  netWorth?: number;
  liquidCapital?: number;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (payload: RegisterInput) => Promise<AuthResult>;
  updateLiquidity: (liquidCapital: number) => Promise<AuthResult>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
        const storedUser = await SecureStore.getItemAsync(USER_STORAGE_KEY);

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));

          try {
            const me = await apiFetch<{ success: boolean; user: User }>('/auth/me');
            if (me.user) {
              setUser(me.user);
              await SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(me.user));
            }
          } catch (err) {
            const status = (err as { status?: number }).status;
            if (status === 401) {
              await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
              await SecureStore.deleteItemAsync(USER_STORAGE_KEY);
              setToken(null);
              setUser(null);
            }
          }
        }
      } catch (err) {
        console.warn('Session restore error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const persistSession = async (nextToken: string, nextUser: User) => {
    setToken(nextToken);
    setUser(nextUser);
    await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, nextToken);
    await SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(nextUser));
  };

  const login = async (email: string, password: string): Promise<AuthResult> => {
    try {
      const data = await apiFetch<{ success: boolean; token: string; user: User; message?: string }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );
      if (!data.token) {
        return { success: false, message: 'Server did not issue a mobile session token.' };
      }
      await persistSession(data.token, data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Unable to sign in.',
      };
    }
  };

  const register = async (payload: RegisterInput): Promise<AuthResult> => {
    try {
      const data = await apiFetch<{ success: boolean; token: string; user: User; message?: string }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            ...payload,
            utmSource: 'mobile_app',
            utmMedium: 'expo',
            landingPath: '/signup',
          }),
        }
      );
      if (!data.token) {
        return { success: false, message: 'Server did not issue a mobile session token.' };
      }
      await persistSession(data.token, data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Registration failed.',
      };
    }
  };

  const updateLiquidity = async (liquidCapital: number): Promise<AuthResult> => {
    try {
      const data = await apiFetch<{ success: boolean; user: User; message?: string }>(
        '/auth/liquidity',
        {
          method: 'PATCH',
          body: JSON.stringify({ liquidCapital }),
        }
      );
      if (data.user) {
        setUser(data.user);
        await SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(data.user));
      }
      return { success: true, user: data.user, message: data.message };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Failed to update verified liquidity.',
      };
    }
  };

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const data = await apiFetch<{ success: boolean; user: User }>('/auth/me');
      if (data.user) {
        setUser(data.user);
        await SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(data.user));
      }
    } catch {
      // ignore transient connectivity errors
    }
  };

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // clear local credentials regardless
    }
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
    await SecureStore.deleteItemAsync(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        register,
        updateLiquidity,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
