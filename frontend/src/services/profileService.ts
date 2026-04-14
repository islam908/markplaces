import api, { ApiResponse } from '@/lib/api';

// ─── Profile / Products Service ─────────────────────────────
// Wraps API calls for profile-related product operations.
// ─────────────────────────────────────────────────────────────

// ─── Types ──────────────────────────────────────────────────

/** Image object returned by the API (ProductResource) */
export interface ApiProductImage {
  id: number;
  url: string;
  thumb: string | null;
  size: number | null;
  mime: string | null;
}

export interface ApiProduct {
  id: string;
  title: string;
  price: number;
  category: string;
  categoryName?: string;
  categoryId: number;
  /** API now returns image objects instead of plain URLs */
  images: ApiProductImage[];
  description: string;
  location: string;
  district?: string;
  contactPhone?: string;
  sellerId: string;
  seller?: {
    id: string;
    username: string;
    name: string;
    avatar: string | null;
    joinDate?: string;
  };
  cityId: number;
  cityName?: string;
  citySlug?: string;
  publishedDate: string;
  isFeatured: boolean;
  isSold: boolean;
  dimensions?: { length?: number; width?: number; height?: number };
  videoUrl?: string;
  lastBumpDate?: string;
  expiresAt?: string;
  viewCount: number;
  shareCount: number;
  likesCount?: number;
  isLiked?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
  };
}

// ─── API calls ──────────────────────────────────────────────

/**
 * GET /products?seller_id=...  — fetch current user's products
 */
export async function getMyProductsApi(page = 1, perPage = 50): Promise<PaginatedResponse<ApiProduct>> {
  const { data } = await api.get<ApiResponse<ApiProduct[]> & { meta?: PaginatedResponse<ApiProduct>['meta'] }>(
    '/products',
    { params: { seller_id: 'me', per_page: perPage, page } },
  );
  return {
    data: data.data ?? [],
    meta: data.meta ?? { currentPage: 1, lastPage: 1, perPage, total: 0 },
  };
}

/**
 * GET /products-liked — fetch products liked by current user
 */
export async function getLikedProductsApi(page = 1, perPage = 50): Promise<PaginatedResponse<ApiProduct>> {
  const { data } = await api.get<ApiResponse<ApiProduct[]> & { meta?: PaginatedResponse<ApiProduct>['meta'] }>(
    '/products-liked',
    { params: { per_page: perPage, page } },
  );
  return {
    data: data.data ?? [],
    meta: data.meta ?? { currentPage: 1, lastPage: 1, perPage, total: 0 },
  };
}

/**
 * POST /products/{product}/bump — bump (refresh date) a product
 */
export async function bumpProductApi(productId: string): Promise<ApiProduct> {
  const { data } = await api.post<ApiResponse<ApiProduct>>(`/products/${productId}/bump`);
  return data.data;
}

/**
 * POST /products/{product}/mark-sold — mark product as sold
 */
export async function markProductSoldApi(productId: string): Promise<ApiProduct> {
  const { data } = await api.post<ApiResponse<ApiProduct>>(`/products/${productId}/mark-sold`);
  return data.data;
}

/**
 * DELETE /products/{product} — delete a product
 */
export async function deleteProductApi(productId: string, reason = 'other'): Promise<void> {
  await api.delete(`/products/${productId}`, { data: { reason } });
}

/**
 * GET /chats?unread-count — get total unread chat count
 */
export async function getUnreadChatCountApi(): Promise<number> {
  const { data } = await api.get<ApiResponse<{ unreadCount: number }>>('/chats/unread-count');
  return data.data?.unreadCount ?? 0;
}

/**
 * GET /chats/total-count — get total chat count for current user
 */
export async function getTotalChatCountApi(): Promise<number> {
  const { data } = await api.get<ApiResponse<{ count: number }>>('/chats/total-count');
  return data.data?.count ?? 0;
}
