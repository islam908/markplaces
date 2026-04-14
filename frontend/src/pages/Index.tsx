import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import HeroBanner from '@/components/home/HeroBanner';
import CategoryPills from '@/components/home/CategoryPills';
import CityFilter from '@/components/home/CityFilter';
import ProductGrid from '@/components/product/ProductGrid';
import { fetchProductsApi } from '@/services/productsService';
import { mapApiProduct } from '@/contexts/ProductsContext';
import { Product } from '@/data/mockData';
import { ArrowLeft, Sparkles, ShieldCheck, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const highlights = [
  {
    title: 'تجربة بيع أسرع',
    description: 'أنشر إعلانك خلال دقائق ووصل للمشترين في ولايتك مباشرة.',
    icon: Sparkles,
  },
  {
    title: 'إعلانات موثوقة',
    description: 'واجهة واضحة ومعلومات دقيقة تساعدك في اتخاذ قرار شراء أفضل.',
    icon: ShieldCheck,
  },
  {
    title: 'تغطية لكل الولايات',
    description: 'فلترة ذكية حسب المدينة والتصنيف للوصول لما تحتاجه بسرعة.',
    icon: MapPin,
  },
];

const Index = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchProductsApi({
        category_slug: selectedCategory ?? undefined,
        city_slug: selectedCity ?? undefined,
        search: searchQuery || undefined,
        per_page: 16,
      });
      setProducts(res.data.map(mapApiProduct));
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedCity, searchQuery]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Build link to ads page preserving current filters
  const adsPageUrl = (() => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedCity) params.set('city', selectedCity);
    if (searchQuery) params.set('search', searchQuery);
    const qs = params.toString();
    return `/ads${qs ? `?${qs}` : ''}`;
  })();

  return (
    <Layout>
      <HeroBanner />
      
      <div className="container py-6">
        {/* Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <CategoryPills
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
          <div className="flex items-center gap-3">
            <CityFilter
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
            />
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link to={adsPageUrl}>
                كل الإعلانات
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        {searchQuery && (
          <p className="text-muted-foreground mb-4">
            نتائج البحث عن: <span className="font-medium text-foreground">"{searchQuery}"</span>
            <span className="mr-2">({products.length} نتيجة)</span>
          </p>
        )}

        <div id="products">
          <ProductGrid
            products={products}
            title={selectedCategory ? undefined : 'أحدث الإعلانات'}
            loading={loading}
          />
        </div>

        {/* "All Ads" link */}
        {!loading && products.length > 0 && (
          <div className="flex justify-center mt-8">
            <Button asChild variant="outline" size="lg" className="gap-2 px-8">
              <Link to={adsPageUrl}>
                عرض كل الإعلانات
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        )}

        <section className="mt-14 rounded-2xl border border-primary/10 bg-gradient-to-b from-primary/5 via-card to-card p-6 md:p-8">
          <div className="mb-6 text-center md:text-right">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">لماذا منصتنا؟</h2>
            <p className="text-muted-foreground">تصميم بسيط، بحث سريع، وتجربة بيع وشراء مناسبة للسوق الجزائري.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {highlights.map((item) => {
              const Icon = item.icon;

              return (
                <Card key={item.title} className="border-primary/10 bg-card/80 shadow-soft">
                  <CardHeader className="pb-2">
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xl">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-7 text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Index;
