import api, { ApiResponse } from '@/lib/api';
import { ApiProduct, ApiProductImage, PaginatedResponse } from '@/services/profileService';

// ─── Products Service ────────────────────────────────────────
// Wraps all public & authenticated product + lookup API calls.
// ──────────────────────────────────────────────────────────────

// ─── Lookup Types ────────────────────────────────────────────

export interface ApiCategory {
  id: number;
  slug: string;
  name: string;
  icon: string;
  sortOrder: number;
  productsCount?: number;
}

export interface ApiCity {
  id: number;
  slug: string;
  name: string;
}

// ─── Filter params for product listing ───────────────────────

export interface ProductFilters {
  category_slug?: string;
  city_slug?: string;
  search?: string;
  seller_id?: string;
  is_sold?: boolean;
  is_featured?: boolean;
  sort_by?: string;
  sort_dir?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

// ─── Lookup API calls ────────────────────────────────────────

/** GET /categories — public */
export async function fetchCategoriesApi(): Promise<ApiCategory[]> {
  const { data } = await api.get<ApiResponse<ApiCategory[]>>('/categories');
  return data.data ?? [];
}

/** GET /cities — public */
export async function fetchCitiesApi(): Promise<ApiCity[]> {
  const { data } = await api.get<ApiResponse<ApiCity[]>>('/cities');
  return data.data ?? [];
}

// ─── Product listing API calls ───────────────────────────────

/** GET /products — public, with filters */
export async function fetchProductsApi(
  filters: ProductFilters = {},
): Promise<PaginatedResponse<ApiProduct>> {
  const params: Record<string, unknown> = {};
  if (filters.category_slug) params.category_slug = filters.category_slug;
  if (filters.city_slug) params.city_slug = filters.city_slug;
  if (filters.search) params.search = filters.search;
  if (filters.seller_id) params.seller_id = filters.seller_id;
  if (filters.is_sold !== undefined) params.is_sold = filters.is_sold ? 1 : 0;
  if (filters.is_featured !== undefined) params.is_featured = filters.is_featured ? 1 : 0;
  if (filters.sort_by) params.sort_by = filters.sort_by;
  if (filters.sort_dir) params.sort_dir = filters.sort_dir;
  params.per_page = filters.per_page ?? 30;
  params.page = filters.page ?? 1;

  const { data } = await api.get<
    ApiResponse<ApiProduct[]> & { meta?: PaginatedResponse<ApiProduct>['meta'] }
  >('/products', { params });

  return {
    data: data.data ?? [],
    meta: data.meta ?? { currentPage: 1, lastPage: 1, perPage: 30, total: 0 },
  };
}

/** GET /products/{id} — public, single product */
export async function fetchProductApi(productId: string): Promise<ApiProduct> {
  const { data } = await api.get<ApiResponse<ApiProduct>>(`/products/${productId}`);
  return data.data;
}

// ─── Product mutations (authenticated) ───────────────────────

/** POST /products — create new product (FormData) */
export async function createProductApi(
  formData: FormData,
  onUploadProgress?: (pct: number) => void,
): Promise<ApiProduct> {
  const { data } = await api.post<ApiResponse<ApiProduct>>('/products', formData, {
    headers: { 'Content-Type': undefined },
    timeout: 180000, // 3 minutes for file uploads
    onUploadProgress: onUploadProgress
      ? (e) => {
          if (e.total) {
            onUploadProgress(Math.round((e.loaded * 100) / e.total));
          }
        }
      : undefined,
  });
  return data.data;
}

/** POST /products/{id} + _method=PUT — update product (FormData) */
export async function updateProductApi(
  productId: string,
  formData: FormData,
  onUploadProgress?: (pct: number) => void,
): Promise<ApiProduct> {
  formData.append('_method', 'PUT');
  const { data } = await api.post<ApiResponse<ApiProduct>>(
    `/products/${productId}`,
    formData,
    {
      headers: { 'Content-Type': undefined },
      timeout: 180000,
      onUploadProgress: onUploadProgress
        ? (e) => {
            if (e.total) {
              onUploadProgress(Math.round((e.loaded * 100) / e.total));
            }
          }
        : undefined,
    },
  );
  return data.data;
}

/** POST /products/{id}/like — toggle like */
export async function toggleLikeApi(
  productId: string,
): Promise<{ liked: boolean }> {
  const { data } = await api.post<ApiResponse<{ liked: boolean }>>(
    `/products/${productId}/like`,
  );
  return data.data;
}

/** POST /products/{id}/share — increment share count */
export async function shareProductApi(
  productId: string,
  method: 'whatsapp' | 'copy_link' | 'native' = 'copy_link',
): Promise<{ shareCount: number }> {
  const { data } = await api.post<ApiResponse<{ shareCount: number }>>(
    `/products/${productId}/share`,
    { method },
  );
  return data.data;
}

// ─── Re-export types used everywhere ─────────────────────────
export type { ApiProduct, ApiProductImage, PaginatedResponse };

// ─── Upload limits ───────────────────────────────────────────

export interface UploadLimits {
  avatar: { maxSizeKb: number; maxSizeHuman: string; allowedTypes: string[] };
  productImage: { maxSizeKb: number; maxSizeHuman: string; maxFiles: number; allowedTypes: string[]; maxWidth: number; maxHeight: number };
  productVideo: { maxSizeKb: number; maxSizeHuman: string; maxDuration: number; allowedTypes: string[] };
}

/** GET /upload-limits — public */
export async function fetchUploadLimitsApi(): Promise<UploadLimits> {
  const { data } = await api.get<ApiResponse<UploadLimits>>('/upload-limits');
  return data.data;
}
