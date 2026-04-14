import api, { ApiResponse } from '@/lib/api';

/* ──────────── Types ──────────── */

export interface DashboardStats {
  users: { total: number; active: number; banned: number; new_today: number };
  products: { total: number; active: number; sold: number; featured: number; deleted: number };
  complaints: { total: number; pending: number; resolved: number };
  deletion_logs: { total: number; sold_platform: number; sold_external: number };
}

export interface ApiUser {
  id: string;
  username: string;
  name: string;
  email: string;
  avatar: string | null;
  phone: string;
  joinDate: string;
  isBanned: boolean;
  isAdmin?: boolean;
  roles?: string[];
  productsCount?: number;
}

export interface ApiComplaint {
  id: string;
  userId: string;
  username: string;
  productId: string | null;
  issueType: string;
  subject: string;
  message: string;
  status: string;
  date: string;
  adminReply: string | null;
  repliedAt: string | null;
}

export interface ApiBankAccount {
  id: string;
  bankName: string;
  beneficiaryName: string;
  iban: string;
  accountNumber: string | null;
  logo: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface ApiDeletionLog {
  id: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  sellerId: string;
  sellerName: string;
  reason: string;
  deletedAt: string;
}

export interface ApiNotification {
  id: string;
  userId: string;
  type: string;
  relatedId: string | null;
  title: string;
  message: string;
  sentAt: string;
  sentBy: string;
  isRead: boolean;
  isBroadcast: boolean;
}

export interface ApiPlatformSettings {
  pledgeText: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

/* ──────────── Dashboard ──────────── */

export async function fetchDashboardApi(): Promise<DashboardStats> {
  const res = await api.get<ApiResponse<DashboardStats>>('/admin/dashboard');
  return res.data.data;
}

/* ──────────── Visitor Statistics ──────────── */

export interface VisitorDailyEntry {
  date: string;
  total: number;
  authenticated: number;
  guests: number;
}

export interface VisitorStats {
  summary: {
    total: number;
    today: number;
    yesterday: number;
    authenticated: number;
    guests: number;
    average: number;
    peak_day: string | null;
    peak_count: number;
  };
  daily: VisitorDailyEntry[];
  days: number;
}

export async function fetchVisitorStatsApi(days = 30): Promise<VisitorStats> {
  const res = await api.get<ApiResponse<VisitorStats>>('/admin/visitor-stats', { params: { days } });
  return res.data.data;
}

/* ──────────── Users ──────────── */

export async function fetchUsersApi(params?: {
  search?: string;
  is_banned?: boolean;
  role?: string;
  per_page?: number;
  page?: number;
}): Promise<PaginatedResponse<ApiUser>> {
  const res = await api.get<ApiResponse<ApiUser[]> & { meta: any }>('/admin/users', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function fetchUserApi(id: string): Promise<ApiUser> {
  const res = await api.get<ApiResponse<ApiUser>>(`/admin/users/${id}`);
  return res.data.data;
}

export async function banUserApi(id: string): Promise<void> {
  await api.put(`/admin/users/${id}/ban`);
}

export async function unbanUserApi(id: string): Promise<void> {
  await api.put(`/admin/users/${id}/unban`);
}

export async function updateUserRoleApi(id: string, role: string): Promise<ApiUser> {
  const res = await api.put<ApiResponse<ApiUser>>(`/admin/users/${id}/role`, { role });
  return res.data.data;
}

export async function fetchUserStatsApi() {
  const res = await api.get<ApiResponse<any>>('/admin/users/stats');
  return res.data.data;
}

/* ──────────── Products (Admin) ──────────── */

export async function fetchAdminProductsApi(params?: Record<string, any>): Promise<PaginatedResponse<any>> {
  const res = await api.get<ApiResponse<any[]> & { meta: any }>('/admin/products', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function toggleFeatureProductApi(id: string) {
  const res = await api.put<ApiResponse<any>>(`/admin/products/${id}/feature`);
  return res.data.data;
}

export async function adminDeleteProductApi(id: string, reason?: string): Promise<void> {
  await api.delete(`/admin/products/${id}`, { data: { reason } });
}

/* ──────────── Complaints (Admin) ──────────── */

export async function fetchAdminComplaintsApi(params?: {
  status?: string;
  issue_type?: string;
  per_page?: number;
  page?: number;
}): Promise<PaginatedResponse<ApiComplaint>> {
  const res = await api.get<ApiResponse<ApiComplaint[]> & { meta: any }>('/admin/complaints', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function replyToComplaintApi(id: string, adminReply: string): Promise<ApiComplaint> {
  const res = await api.put<ApiResponse<ApiComplaint>>(`/admin/complaints/${id}/reply`, { admin_reply: adminReply });
  return res.data.data;
}

export async function fetchComplaintStatsApi() {
  const res = await api.get<ApiResponse<any>>('/admin/complaints/stats');
  return res.data.data;
}

/* ──────────── Complaints (User) ──────────── */

export async function fetchMyComplaintsApi(params?: { per_page?: number; page?: number }): Promise<PaginatedResponse<ApiComplaint>> {
  const res = await api.get<ApiResponse<ApiComplaint[]> & { meta: any }>('/complaints', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function submitComplaintApi(data: {
  product_id?: string;
  issue_type: string;
  subject: string;
  message: string;
}): Promise<ApiComplaint> {
  const res = await api.post<ApiResponse<ApiComplaint>>('/complaints', data);
  return res.data.data;
}

/* ──────────── Bank Accounts (Admin) ──────────── */

export async function fetchBankAccountsApi(): Promise<ApiBankAccount[]> {
  const res = await api.get<ApiResponse<ApiBankAccount[]>>('/admin/bank-accounts');
  return res.data.data;
}

export async function createBankAccountApi(formData: FormData): Promise<ApiBankAccount> {
  const res = await api.post<ApiResponse<ApiBankAccount>>('/admin/bank-accounts', formData, {
    headers: { 'Content-Type': undefined },
  });
  return res.data.data;
}

export async function updateBankAccountApi(id: string, formData: FormData): Promise<ApiBankAccount> {
  const res = await api.post<ApiResponse<ApiBankAccount>>(`/admin/bank-accounts/${id}`, formData, {
    headers: { 'Content-Type': undefined },
  });
  return res.data.data;
}

export async function deleteBankAccountApi(id: string): Promise<void> {
  await api.delete(`/admin/bank-accounts/${id}`);
}

export async function toggleBankAccountApi(id: string): Promise<ApiBankAccount> {
  const res = await api.put<ApiResponse<ApiBankAccount>>(`/admin/bank-accounts/${id}/toggle`);
  return res.data.data;
}

/* ──────────── Deletion Logs (Admin) ──────────── */

export async function fetchDeletionLogsApi(params?: {
  reason?: string;
  per_page?: number;
  page?: number;
}): Promise<PaginatedResponse<ApiDeletionLog>> {
  const res = await api.get<ApiResponse<ApiDeletionLog[]> & { meta: any }>('/admin/deletion-logs', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function fetchDeletionLogStatsApi() {
  const res = await api.get<ApiResponse<any>>('/admin/deletion-logs/stats');
  return res.data.data;
}

/* ──────────── Notifications (User) ──────────── */

export async function fetchNotificationsApi(params?: { per_page?: number; page?: number }): Promise<PaginatedResponse<ApiNotification>> {
  const res = await api.get<ApiResponse<ApiNotification[]> & { meta: any }>('/notifications', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function markNotificationReadApi(id: string): Promise<void> {
  await api.put(`/notifications/${id}/read`);
}

export async function markAllNotificationsReadApi(): Promise<void> {
  await api.put('/notifications/read-all');
}

export async function fetchNotificationUnreadCountApi(): Promise<number> {
  const res = await api.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count');
  return res.data.data.unreadCount;
}

export async function deleteNotificationApi(id: string): Promise<void> {
  await api.delete(`/notifications/${id}`);
}

export async function deleteAllNotificationsApi(): Promise<{ deletedCount: number }> {
  const res = await api.delete<ApiResponse<{ deletedCount: number }>>('/notifications');
  return res.data.data;
}

export async function deleteReadNotificationsApi(): Promise<{ deletedCount: number }> {
  const res = await api.delete<ApiResponse<{ deletedCount: number }>>('/notifications/read');
  return res.data.data;
}

/* ──────────── Notifications (Admin Send) ──────────── */

export async function sendNotificationApi(data: {
  user_id?: string;
  is_broadcast?: boolean;
  title: string;
  message: string;
}): Promise<ApiNotification> {
  const res = await api.post<ApiResponse<ApiNotification>>('/admin/notifications', data);
  return res.data.data;
}

/* ──────────── Admin Direct Message (Chat + Notification) ──────────── */

export async function sendAdminMessageApi(data: {
  user_id: string;
  title: string;
  message: string;
}): Promise<any> {
  const res = await api.post<ApiResponse<any>>('/admin/send-message', data);
  return res.data.data;
}

/* ──────────── Security Warning ──────────── */

export async function sendSecurityWarningApi(data: {
  user_id: string;
  reason: string;
  message?: string;
}): Promise<ApiNotification> {
  const res = await api.post<ApiResponse<ApiNotification>>('/admin/security-warning', data);
  return res.data.data;
}

/* ──────────── Platform Settings ──────────── */

export async function fetchSettingsApi(): Promise<ApiPlatformSettings> {
  const res = await api.get<ApiResponse<ApiPlatformSettings>>('/settings');
  return res.data.data;
}

export async function updateSettingsApi(data: {
  pledge_text?: string;
}): Promise<void> {
  await api.put('/admin/settings', data);
}
