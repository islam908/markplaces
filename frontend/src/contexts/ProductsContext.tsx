import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { Product } from '@/data/mockData';
import {
  fetchProductsApi,
  fetchProductApi,
  createProductApi,
  updateProductApi,
  type ApiProduct,
  type ProductFilters,
} from '@/services/productsService';

// ─── Helper: extract URL string from an image entry ─────────
// API may return image objects {id,url,thumb,...} or plain strings (legacy).
function imageUrl(img: unknown): string {
  if (typeof img === 'string') return img;
  if (img && typeof img === 'object' && 'url' in img) return (img as { url: string }).url;
  return '';
}

// ─── Map API product → frontend Product shape ───────────────

export function mapApiProduct(p: ApiProduct): Product {
  return {
    id: String(p.id),
    title: p.title,
    price: p.price,
    category: p.category ?? '',
    categoryName: p.categoryName,
    images: (p.images ?? []).map(imageUrl).filter(Boolean),
    description: p.description ?? '',
    location: p.location ?? p.cityName ?? '',
    district: p.district,
    contactPhone: p.contactPhone,
    sellerId: String(p.sellerId),
    publishedDate: p.publishedDate ?? new Date().toISOString(),
    isFeatured: p.isFeatured ?? false,
    isSold: p.isSold ?? false,
    dimensions: p.dimensions,
    videoUrl: p.videoUrl,
    lastBumpDate: p.lastBumpDate,
    expiresAt: p.expiresAt,
    viewCount: p.viewCount ?? 0,
    shareCount: p.shareCount ?? 0,
    likesCount: p.likesCount ?? 0,
    isLiked: p.isLiked ?? false,
    seller: p.seller,
    cityId: p.cityId,
    cityName: p.cityName,
    categoryId: p.categoryId,
  };
}

// ─── Context types ──────────────────────────────────────────

interface ProductsContextType {
  products: Product[];
  loading: boolean;
  /** Fetch products with given filters — also updates `products` state */
  loadProducts: (filters?: ProductFilters) => Promise<Product[]>;
  getProductById: (id: string) => Product | undefined;
  /** Fetch a single product from API (does NOT require products state) */
  fetchProduct: (id: string) => Promise<Product>;
  getProductsBySeller: (sellerId: string) => Product[];
  getProductsByCategory: (category: string) => Product[];
  getFeaturedProducts: () => Product[];
  addProduct: (product: Product) => void;
  updateProduct: (productId: string, data: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export const ProductsProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  // Load products from API (initial load)
  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadProducts = useCallback(async (filters: ProductFilters = {}) => {
    setLoading(true);
    try {
      const res = await fetchProductsApi({ per_page: 50, ...filters });
      const mapped = res.data.map(mapApiProduct);
      setProducts(mapped);
      return mapped;
    } catch (err) {
      console.error('Failed to load products', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProduct = useCallback(async (id: string): Promise<Product> => {
    const raw = await fetchProductApi(id);
    return mapApiProduct(raw);
  }, []);

  const getProductById = (id: string) => products.find(p => p.id === id);

  const getProductsBySeller = (sellerId: string) =>
    products.filter(p => p.sellerId === sellerId);

  const getProductsByCategory = (category: string) =>
    products.filter(p => p.category === category);

  const getFeaturedProducts = () => products.filter(p => p.isFeatured);

  /** Optimistic local add (after API create succeeds in the page) */
  const addProduct = (product: Product) => {
    setProducts(prev => [product, ...prev]);
  };

  /** Optimistic local update */
  const updateProduct = (productId: string, data: Partial<Product>) => {
    setProducts(prev =>
      prev.map(product =>
        product.id === productId ? { ...product, ...data } : product,
      ),
    );
  };

  /** Optimistic local delete */
  const deleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  };

  return (
    <ProductsContext.Provider
      value={{
        products,
        loading,
        loadProducts,
        getProductById,
        fetchProduct,
        getProductsBySeller,
        getProductsByCategory,
        getFeaturedProducts,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
};