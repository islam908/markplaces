import axios from 'axios';
import { logError } from '@/lib/errorHandler';

// ─── API Client ─────────────────────────────────────────────
// Centralized axios instance for all backend API calls.
// Handles base URL, auth tokens, and unified error responses.
// ─────────────────────────────────────────────────────────────

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
  timeout: 30000,
});

// ─── Token helpers ──────────────────────────────────────────

const TOKEN_KEY = 'marktplace_token';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const removeToken = (): void => localStorage.removeItem(TOKEN_KEY);

// ─── Request interceptor (attach Bearer token + FormData fix) ─

api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // When sending FormData, remove Content-Type so the browser
    // sets multipart/form-data with the correct boundary automatically.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ─── Response interceptor (unified error handling) ──────────

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Structured logging for API errors
    if (axios.isAxiosError(error)) {
      logError({
        type: 'api',
        message: error.response?.data?.message || error.message,
        url: error.config?.url,
        extra: {
          status: error.response?.status,
          method: error.config?.method?.toUpperCase(),
        },
      });
    }

    // Auto-logout on 401 (token expired / invalid)
    if (error.response?.status === 401) {
      removeToken();
      localStorage.removeItem('marktplace_user');
      // Only redirect if we're not already on the login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

// ─── Typed API response shape ───────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

/**
 * Extract a user-friendly error message from an axios error.
 * Prioritizes specific validation errors over the generic message.
 */
export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    // Prioritize specific validation errors (422)
    if (data?.errors) {
      const allMessages: string[] = [];
      for (const messages of Object.values(data.errors)) {
        if (Array.isArray(messages)) {
          allMessages.push(...messages);
        }
      }
      if (allMessages.length > 0) return allMessages.join('، ');
    }
    if (data?.message) return data.message;
    if (error.message === 'Network Error') return 'تعذر الاتصال بالخادم';
    if (error.code === 'ECONNABORTED') return 'انتهت مهلة الطلب، يرجى المحاولة مرة أخرى';
  }
  return 'حدث خطأ غير متوقع';
}

/**
 * Extract raw validation errors map from a 422 response.
 * Returns null if the error is not a validation error.
 */
export function extractValidationErrors(error: unknown): Record<string, string[]> | null {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    if (data?.errors && error.response?.status === 422) {
      return data.errors;
    }
  }
  return null;
}

export default api;
