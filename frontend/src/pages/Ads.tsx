import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import CategoryPills from '@/components/home/CategoryPills';
import CityFilter from '@/components/home/CityFilter';
import ProductCard from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/Skeletons';
import { fetchProductsApi } from '@/services/productsService';
import { mapApiProduct } from '@/contexts/ProductsContext';
import { Product } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Loader2, SlidersHorizontal, Package } from 'lucide-react';

const PER_PAGE = 20;

const Ads = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial filters from URL
  const initialCategory = searchParams.get('category') || null;
  const initialCity = searchParams.get('city') || null;
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState<string | null>(initialCategory);
  const [selectedCity, setSelectedCity] = useState<string | null>(initialCity);
  const [searchQuery] = useState(initialSearch);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Track if it's the first load vs filter change
  const isFirstLoad = useRef(true);

  // Sync filters to URL
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedCity) params.set('city', selectedCity);
    if (searchQuery) params.set('search', searchQuery);
    setSearchParams(params, { replace: true });
  }, [selectedCategory, selectedCity, searchQuery, setSearchParams]);

  const loadProducts = useCallback(
    async (page = 1, append = false) => {
      if (page === 1) setLoading(true);
      else setLoadingMore(true);

      try {
        const res = await fetchProductsApi({
          category_slug: selectedCategory ?? undefined,
          city_slug: selectedCity ?? undefined,
          search: searchQuery || undefined,
          per_page: PER_PAGE,
          page,
        });
        const mapped = res.data.map(mapApiProduct);
        setProducts((prev) => (append ? [...prev, ...mapped] : mapped));
        setCurrentPage(res.meta.currentPage);
        setLastPage(res.meta.lastPage);
        setTotal(res.meta.total);
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [selectedCategory, selectedCity, searchQuery],
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    loadProducts(1);
  }, [loadProducts]);

  const handleLoadMore = () => {
    if (currentPage < lastPage) {
      loadProducts(currentPage + 1, true);
    }
  };

  const hasMore = currentPage < lastPage;

  return (
    <Layout>
      <div className="container py-6" dir="rtl">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">كل الإعلانات</h1>
          {!loading && (
            <p className="text-sm text-muted-foreground mt-1">
              {total} إعلان متاح
            </p>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-card rounded-xl border border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <SlidersHorizontal className="h-4 w-4" />
            <span>تصفية</span>
          </div>
          <CategoryPills
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
          <CityFilter
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
          />
        </div>

        {searchQuery && (
          <p className="text-muted-foreground mb-4">
            نتائج البحث عن:{' '}
            <span className="font-medium text-foreground">"{searchQuery}"</span>
            <span className="mr-2">({total} نتيجة)</span>
          </p>
        )}

        {/* Products Grid */}
        {loading ? (
          <ProductGridSkeleton count={PER_PAGE} />
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Package className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold mb-2">لا توجد إعلانات</h3>
            <p className="text-muted-foreground text-sm">
              لم يتم العثور على إعلانات تطابق معايير البحث
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Load More */}
            {hasMore && (
              <div className="flex justify-center mt-8">
                <Button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  variant="outline"
                  size="lg"
                  className="gap-2 px-8"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      جاري التحميل...
                    </>
                  ) : (
                    'عرض المزيد'
                  )}
                </Button>
              </div>
            )}

            {/* Page info */}
            {!loading && products.length > 0 && (
              <p className="text-center text-xs text-muted-foreground mt-4">
                عرض {products.length} من {total} إعلان
              </p>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default Ads;
