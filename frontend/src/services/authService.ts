import api, { ApiResponse, setToken, removeToken } from '@/lib/api';

// ─── Auth Service ───────────────────────────────────────────
// Wraps all authentication-related API calls.
// Returns clean data — error handling is left to the caller.
// ─────────────────────────────────────────────────────────────

// ─── Types ──────────────────────────────────────────────────

export interface ApiUser {
  id: string;
  username: string;
  name: string;
  email: string;
  avatar: string | null;
  phone: string | null;
  joinDate: string;
  isBanned: boolean;
  isAdmin?: boolean;
  roles?: string[];
  productsCount?: number;
}

export interface LoginPayload {
  login: string;   // email or username
  password: string;
}

export interface RegisterPayload {
  name: string;
  username: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  username?: string;
  phone?: string;
  avatar?: File;
}

export interface ChangePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export interface SendOtpPayload {
  email: string;
}

export interface VerifyOtpPayload {
  email: string;
  code: string;
}

export interface GoogleAuthPayload {
  google_id: string;
  email: string;
  name: string;
  avatar?: string;
}

interface AuthData {
  user: ApiUser;
  token: string;
}

// ─── API calls ──────────────────────────────────────────────

/**
 * POST /auth/login
 */
export async function loginApi(payload: LoginPayload): Promise<AuthData> {
  const { data } = await api.post<ApiResponse<AuthData>>('/auth/login', payload);
  setToken(data.data.token);
  return data.data;
}

/**
 * POST /auth/register
 */
export async function registerApi(payload: RegisterPayload): Promise<AuthData> {
  const { data } = await api.post<ApiResponse<AuthData>>('/auth/register', payload);
  setToken(data.data.token);
  return data.data;
}

/**
 * POST /auth/logout
 */
export async function logoutApi(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } finally {
    removeToken();
  }
}

/**
 * GET /auth/me  — fetch the currently authenticated user.
 */
export async function getMeApi(): Promise<ApiUser> {
  const { data } = await api.get<ApiResponse<ApiUser>>('/auth/me');
  return data.data;
}

/**
 * PUT /auth/profile
 */
export async function updateProfileApi(payload: UpdateProfilePayload): Promise<ApiUser> {
  // Always use FormData + POST with _method=PUT for Laravel compatibility
  const formData = new FormData();
  formData.append('_method', 'PUT');
  if (payload.name) formData.append('name', payload.name);
  if (payload.username) formData.append('username', payload.username);
  if (payload.phone) formData.append('phone', payload.phone);
  if (payload.avatar) formData.append('avatar', payload.avatar);

  const { data } = await api.post<ApiResponse<ApiUser>>('/auth/profile', formData, {
    headers: { 'Content-Type': undefined },
  });
  return data.data;
}

/**
 * PUT /auth/password
 */
export async function changePasswordApi(payload: ChangePasswordPayload): Promise<void> {
  await api.put('/auth/password', payload);
}

/**
 * POST /auth/send-otp
 */
export async function sendOtpApi(payload: SendOtpPayload): Promise<void> {
  await api.post('/auth/send-otp', payload);
}

/**
 * POST /auth/verify-otp
 */
export async function verifyOtpApi(payload: VerifyOtpPayload): Promise<void> {
  await api.post('/auth/verify-otp', payload);
}

/**
 * POST /auth/google — Google OAuth login/register
 */
export async function googleAuthApi(payload: GoogleAuthPayload): Promise<AuthData> {
  const { data } = await api.post<ApiResponse<AuthData>>('/auth/google', payload);
  setToken(data.data.token);
  return data.data;
}
