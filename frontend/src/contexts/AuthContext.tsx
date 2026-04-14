import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { User } from '@/data/mockData';
import {
  loginApi,
  registerApi,
  logoutApi,
  getMeApi,
  updateProfileApi,
  googleAuthApi,
  type ApiUser,
  type RegisterPayload,
  type GoogleAuthPayload,
} from '@/services/authService';
import { getToken, removeToken } from '@/lib/api';

// ─── Context shape ──────────────────────────────────────────

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (loginField: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: (payload: GoogleAuthPayload) => Promise<void>;
  updateUser: (updatedData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Helpers ────────────────────────────────────────────────

const STORAGE_KEY = 'marktplace_user';

/**
 * Map API user response → frontend User interface.
 * We map `name` → `username` so every component that shows
 * `currentUser.username` renders the display name seamlessly.
 */
const mapApiUser = (apiUser: ApiUser): User => ({
  id: apiUser.id,
  username: apiUser.name || apiUser.username,   // display name
  name: apiUser.name,
  handle: apiUser.username,                     // unique handle
  email: apiUser.email,
  avatar:
    apiUser.avatar || '',
  joinDate: apiUser.joinDate,
  isBanned: apiUser.isBanned,
  isAdmin: apiUser.isAdmin || (apiUser.roles?.includes('admin') ?? false),
  phone: apiUser.phone ?? undefined,
  roles: apiUser.roles,
});

const getStoredUser = (): User | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

// ─── Provider ───────────────────────────────────────────────

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(getStoredUser);
  const [isLoading, setIsLoading] = useState<boolean>(!!getToken());

  // Persist user to localStorage whenever it changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [currentUser]);

  // On mount, validate stored token with the server
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    getMeApi()
      .then((apiUser) => {
        setCurrentUser(mapApiUser(apiUser));
      })
      .catch(() => {
        // Token invalid — clear everything
        removeToken();
        setCurrentUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  // ── Login ─────────────────────────────────────────────────

  const login = useCallback(async (loginField: string, password: string) => {
    const { user } = await loginApi({ login: loginField, password });
    setCurrentUser(mapApiUser(user));
  }, []);

  // ── Register ──────────────────────────────────────────────

  const register = useCallback(async (payload: RegisterPayload) => {
    const { user } = await registerApi(payload);
    setCurrentUser(mapApiUser(user));
  }, []);

  // ── Logout ────────────────────────────────────────────────

  const logout = useCallback(async () => {
    // Clear state immediately so the UI responds instantly
    setCurrentUser(null);
    try {
      await logoutApi();
    } catch {
      // Silently fail — user is already logged out locally
    }
  }, []);

  // ── Update User (optimistic + persist) ────────────────────

  const loginWithGoogle = useCallback(async (payload: GoogleAuthPayload) => {
    const { user } = await googleAuthApi(payload);
    setCurrentUser(mapApiUser(user));
  }, []);

  // ── Update User helper ───────────────────────────────────

  const updateUser = useCallback((updatedData: Partial<User>) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      return { ...prev, ...updatedData };
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        login,
        register,
        logout,
        loginWithGoogle,
        updateUser,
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
