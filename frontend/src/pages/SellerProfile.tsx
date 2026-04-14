import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import ProductGrid from '@/components/product/ProductGrid';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Product } from '@/data/mockData';
import { Calendar, Package, MessageCircle } from 'lucide-react';
import { ProfileSkeleton, ProductGridSkeleton } from '@/components/Skeletons';
import { mapApiProduct } from '@/contexts/ProductsContext';
import api, { ApiResponse } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface SellerData {
  id: string;
  username: string;
  name: string;
  avatar: string | null;
  joinDate: string;
  productsCount?: number;
}

const SellerProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const [seller, setSeller] = useState<SellerData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  const fetchSeller = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await api.get<ApiResponse<SellerData>>(`/sellers/${id}`);
      setSeller(data.data);
    } catch {
      setSeller(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const fetchProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    try {
      const { data } = await api.get<ApiResponse<any[]>>(`/sellers/${id}/products`);
      setProducts(data.data.map(mapApiProduct));
    } catch {
      setProducts([]);
    } finally {
      setIsLoadingProducts(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchSeller();
      fetchProducts();
    }
  }, [id, fetchSeller, fetchProducts]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-DZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // If this is the current user, redirect to their profile
  const isOwnProfile = currentUser && seller && currentUser.id === seller.id;

  if (isLoading) {
    return (
      <Layout>
        <ProfileSkeleton />
      </Layout>
    );
  }

  if (!seller) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">المستخدم غير موجود</h1>
          <Button asChild>
            <Link to="/">العودة للرئيسية</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const avatarUrl = seller.avatar || '';

  return (
    <Layout>
      <div className="container py-8" dir="rtl">
        {/* Seller Header */}
        <div className="bg-gradient-to-bl from-primary/10 via-background to-sand/30 rounded-2xl p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <Avatar className="h-24 w-24 md:h-32 md:w-32 border-4 border-background shadow-soft">
              <AvatarImage src={avatarUrl} alt={seller.name} />
              <AvatarFallback className="text-3xl">{seller.name.slice(0, 2)}</AvatarFallback>
            </Avatar>

            <div className="flex-1 text-center md:text-right">
              <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap mb-2">
                <h1 className="text-2xl md:text-3xl font-bold">{seller.name}</h1>
              </div>
              <p className="text-muted-foreground mb-1">@{seller.username}</p>
              <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>عضو منذ {formatDate(seller.joinDate)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              {isOwnProfile ? (
                <Button asChild variant="outline" className="gap-2">
                  <Link to="/profile">
                    <span>ملفي الشخصي</span>
                  </Link>
                </Button>
              ) : (
                <Button asChild variant="outline" className="gap-2">
                  <Link to="/inbox">
                    <MessageCircle className="h-4 w-4" />
                    <span>مراسلة البائع</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 mt-8 max-w-md mx-auto md:mx-0">
            <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-primary">{products.length}</p>
              <p className="text-sm text-muted-foreground">إعلانات نشطة</p>
            </div>
          </div>
        </div>

        {/* Products */}
        <div>
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Package className="h-5 w-5" />
            إعلانات البائع
          </h2>

          {isLoadingProducts ? (
            <ProductGridSkeleton count={4} />
          ) : products.length > 0 ? (
            <ProductGrid products={products} />
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-xl">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">لا توجد إعلانات</h3>
              <p className="text-muted-foreground">لم ينشر هذا البائع أي إعلانات بعد</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default SellerProfile;
