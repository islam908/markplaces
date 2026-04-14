import api, { ApiResponse } from '@/lib/api';

// ─── Chats Service ───────────────────────────────────────────
// Wraps all chat / messaging API calls.
// ──────────────────────────────────────────────────────────────

// ─── Types ───────────────────────────────────────────────────

export interface ApiChatParticipant {
  id: string;
  name: string;
  username?: string;
  avatar: string | null;
}

export interface ApiChat {
  id: string;
  participants: ApiChatParticipant[];
  productId: string;
  productTitle: string;
  productImage: string | null;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isClosed: boolean;
  isAdminChat?: boolean;
}

export interface ApiMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderUsername?: string;
  senderAvatar?: string | null;
  text: string;
  timestamp: string;
  isRead: boolean;
  readAt?: string | null;
  isSystemMessage: boolean;
}

export interface PaginatedMessages {
  data: ApiMessage[];
  meta: {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
  };
}

// ─── API calls ───────────────────────────────────────────────

/** GET /chats — list all chats for authenticated user */
export async function fetchChatsApi(): Promise<ApiChat[]> {
  const { data } = await api.get<ApiResponse<ApiChat[]>>('/chats');
  return data.data ?? [];
}

/** POST /chats — start a new chat (or return existing) */
export async function startChatApi(payload: {
  product_id: string;
  seller_id: string;
  message: string;
}): Promise<ApiChat> {
  const { data } = await api.post<ApiResponse<ApiChat>>('/chats', payload);
  return data.data;
}

/** GET /chats/{chatId}/messages — get messages for a chat */
export async function fetchMessagesApi(
  chatId: string,
  page = 1,
  perPage = 50,
): Promise<PaginatedMessages> {
  const { data } = await api.get<
    ApiResponse<ApiMessage[]> & { meta?: PaginatedMessages['meta'] }
  >(`/chats/${chatId}/messages`, { params: { page, per_page: perPage } });
  return {
    data: data.data ?? [],
    meta: data.meta ?? { currentPage: 1, lastPage: 1, perPage, total: 0 },
  };
}

/** POST /chats/{chatId}/messages — send a message */
export async function sendMessageApi(
  chatId: string,
  text: string,
): Promise<ApiMessage> {
  const { data } = await api.post<ApiResponse<ApiMessage>>(
    `/chats/${chatId}/messages`,
    { text },
  );
  return data.data;
}

/** DELETE /chats/{chatId} — delete a chat */
export async function deleteChatApi(chatId: string): Promise<void> {
  await api.delete(`/chats/${chatId}`);
}

/** GET /chats/unread-count */
export async function fetchUnreadCountApi(): Promise<number> {
  const { data } = await api.get<ApiResponse<{ unreadCount: number }>>(
    '/chats/unread-count',
  );
  return data.data?.unreadCount ?? 0;
}

/* ──────────── Admin Chat APIs ──────────── */

/** GET /admin/chats — admin views all chats */
export async function fetchAdminChatsApi(params?: {
  search?: string;
  per_page?: number;
  page?: number;
}): Promise<{ data: ApiChat[]; meta: any }> {
  const res = await api.get<ApiResponse<ApiChat[]> & { meta: any }>('/admin/chats', { params });
  return { data: res.data.data ?? [], meta: res.data.meta };
}

/** GET /admin/chats/{chatId}/messages — admin view messages */
export async function fetchAdminChatMessagesApi(
  chatId: string,
  page = 1,
  perPage = 100,
): Promise<PaginatedMessages> {
  const { data } = await api.get<
    ApiResponse<ApiMessage[]> & { meta?: PaginatedMessages['meta'] }
  >(`/admin/chats/${chatId}/messages`, { params: { page, per_page: perPage } });
  return {
    data: data.data ?? [],
    meta: data.meta ?? { currentPage: 1, lastPage: 1, perPage, total: 0 },
  };
}

/** DELETE /admin/chats/messages/{messageId} — admin delete a single message */
export async function adminDeleteMessageApi(messageId: string): Promise<void> {
  await api.delete(`/admin/chats/messages/${messageId}`);
}
