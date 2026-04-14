import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import ProductGrid from '@/components/product/ProductGrid';
import SellerProductCard from '@/components/product/SellerProductCard';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { Product } from '@/data/mockData';
import { Edit, Plus, Calendar, Package, Heart, LifeBuoy, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { ProductGridSkeleton } from '@/components/Skeletons';
import { Share2, Eye } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { DeleteReason } from '@/contexts/DeletionLogsContext';
import {
  getMyProductsApi,
  getLikedProductsApi,
  bumpProductApi,
  markProductSoldApi,
  deleteProductApi,
  getTotalChatCountApi,
} from '@/services/profileService';
import { useToast } from '@/hooks/use-toast';
import { extractErrorMessage } from '@/lib/api';
import { mapApiProduct } from '@/contexts/ProductsContext';

const Profile = () => {
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();


  // ── API data ──────────────────────────────────────────
  const [userProducts, setUserProducts] = useState<Product[]>([]);
  const [savedProducts, setSavedProducts] = useState<Product[]>([]);
  const [totalChats, setTotalChats] = useState(0);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingSaved, setIsLoadingSaved] = useState(true);

  // ── Fetch data from API ───────────────────────────────
  const fetchProducts = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingProducts(true);
    try {
      const res = await getMyProductsApi();
      setUserProducts(res.data.map(mapApiProduct));
    } catch {
      // silently fail — show empty state
    } finally {
      setIsLoadingProducts(false);
    }
  }, [isAuthenticated]);

  const fetchSaved = useCallback(async () => {
    setIsLoadingSaved(true);
    try {
      const res = await getLikedProductsApi();
      setSavedProducts(res.data.map(mapApiProduct));
    } catch {
      // silently fail
    } finally {
      setIsLoadingSaved(false);
    }
  }, []);

  const fetchChatCount = useCallback(async () => {
    try {
      const count = await getTotalChatCountApi();
      setTotalChats(count);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchSaved();
    fetchChatCount();
  }, [fetchProducts, fetchSaved, fetchChatCount]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-DZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleBumpProduct = async (productId: string) => {
    try {
      await bumpProductApi(productId);
      toast({ title: 'تم رفع المنتج', description: 'سيظهر المنتج في أعلى القائمة' });
      fetchProducts();
    } catch (error) {
      toast({ title: 'خطأ', description: extractErrorMessage(error), variant: 'destructive' });
    }
  };

  const handleMarkAsSold = async (productId: string, _soldViaPlatform: boolean) => {
    try {
      await markProductSoldApi(productId);
      toast({ title: 'تم', description: 'تم تحديد المنتج كمباع' });
      fetchProducts();
    } catch (error) {
      toast({ title: 'خطأ', description: extractErrorMessage(error), variant: 'destructive' });
    }
  };

  const handleDeleteProduct = async (productId: string, reason: DeleteReason) => {
    if (reason === 'sold_platform') return;
    try {
      await deleteProductApi(productId, reason);
      toast({ title: 'تم الحذف', description: 'تم حذف المنتج بنجاح' });
      fetchProducts();
    } catch (error) {
      toast({ title: 'خطأ', description: extractErrorMessage(error), variant: 'destructive' });
    }
  };

  // Calculate totals for user's products
  const totalViews = userProducts.reduce((sum, p) => sum + (p.viewCount || 0), 0);
  const totalShares = userProducts.reduce((sum, p) => sum + (p.shareCount || 0), 0);

  if (!isAuthenticated || !currentUser) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">يجب تسجيل الدخول أولاً</h1>
          <Button asChild>
            <Link to="/login">تسجيل الدخول</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8" dir="rtl">
        {/* Profile Header */}
        <div className={`rounded-2xl p-6 md:p-8 mb-8 ${currentUser.isAdmin ? 'bg-gradient-to-bl from-amber-500/15 via-background to-amber-100/20 border border-amber-200/40' : 'bg-gradient-to-bl from-primary/10 via-background to-sand/30'}`}>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <Avatar className={`h-24 w-24 md:h-32 md:w-32 border-4 shadow-soft ${currentUser.isAdmin ? 'border-amber-400/60' : 'border-background'}`}>
                <AvatarImage src={currentUser.avatar} alt={currentUser.username} />
                <AvatarFallback className="text-3xl">{currentUser.username.slice(0, 2)}</AvatarFallback>
              </Avatar>
              {currentUser.isAdmin && (
                <div className="absolute -bottom-1 -right-1 bg-amber-500 text-white rounded-full p-1.5 shadow-md">
                  <ShieldCheck className="h-5 w-5" />
                </div>
              )}
            </div>

            <div className="flex-1 text-center md:text-right">
              <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap mb-2">
                <h1 className="text-2xl md:text-3xl font-bold">{currentUser.username}</h1>
                {currentUser.isAdmin && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 text-sm font-semibold border border-amber-300/40">
                    <ShieldCheck className="h-4 w-4" />
                    إدارة المنصة
                  </span>
                )}
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>عضو منذ {formatDate(currentUser.joinDate)}</span>
              </div>
              {currentUser.isAdmin && (
                <p className="text-sm text-amber-600 mt-1">حساب الإدارة </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <Button asChild variant="outline" className="gap-2">
                <RouterLink to="/profile/edit">
                  <Edit className="h-4 w-4" />
                  <span>تعديل الملف</span>
                </RouterLink>
              </Button>
              {currentUser.isAdmin ? (
                <Button asChild className="gap-2 bg-amber-600 hover:bg-amber-700 text-white">
                  <RouterLink to="/admin">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>لوحة التحكم</span>
                  </RouterLink>
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline" className="gap-2">
                    <RouterLink to="/support">
                      <LifeBuoy className="h-4 w-4" />
                      <span>الدعم والشكاوى</span>
                    </RouterLink>
                  </Button>
                  <Button asChild className="gap-2">
                    <Link to="/add-product">
                      <Plus className="h-4 w-4" />
                      <span>إعلان جديد</span>
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Stats */}
          {!currentUser.isAdmin && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mt-8">
              <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-primary">{userProducts.length}</p>
                <p className="text-sm text-muted-foreground">إعلاناتي</p>
              </div>
              <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-primary">{savedProducts.length}</p>
                <p className="text-sm text-muted-foreground">المحفوظات</p>
              </div>
              <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-primary">{totalViews}</p>
                <p className="text-sm text-muted-foreground">المشاهدات</p>
              </div>
              <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-share">{totalShares}</p>
                <p className="text-sm text-muted-foreground">المشاركات</p>
              </div>
              <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-primary">{totalChats}</p>
                <p className="text-sm text-muted-foreground">المحادثات</p>
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Content */}
        {currentUser.isAdmin && (
          <div className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/30 rounded-2xl p-6 md:p-8 text-center">
            <ShieldCheck className="h-16 w-16 mx-auto text-amber-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">حساب إدارة المنصة</h2>
            <Button asChild size="lg" className="gap-2 bg-amber-600 hover:bg-amber-700 text-white">
              <RouterLink to="/admin">
                <LayoutDashboard className="h-5 w-5" />
                <span>الذهاب إلى لوحة التحكم</span>
              </RouterLink>
            </Button>
          </div>
        )}

        {/* Tabs - Regular Users Only */}
        {!currentUser.isAdmin && (
        <Tabs defaultValue="listings" className="w-full" dir="rtl">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 ml-auto">
            <TabsTrigger value="listings" className="gap-2">
              <Package className="h-4 w-4" />
              <span>إعلاناتي</span>
            </TabsTrigger>
            <TabsTrigger value="saved" className="gap-2">
              <Heart className="h-4 w-4" />
              <span>المحفوظات</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="listings">
            {isLoadingProducts ? (
              <ProductGridSkeleton count={4} />
            ) : userProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {userProducts.map((product) => (
                  <SellerProductCard 
                    key={product.id} 
                    product={product} 
                    onBump={handleBumpProduct}
                    onMarkAsSold={handleMarkAsSold}
                    onDelete={handleDeleteProduct}
                    onProductUpdated={(updated) => {
                      setUserProducts((prev) =>
                        prev.map((p) => (p.id === updated.id ? updated : p))
                      );
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-muted/30 rounded-xl">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">لا توجد إعلانات</h3>
                <p className="text-muted-foreground mb-4">لم تقم بنشر أي إعلانات بعد</p>
                <Button asChild>
                  <Link to="/add-product">أضف إعلانك الأول</Link>
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="saved">
            {isLoadingSaved ? (
              <ProductGridSkeleton count={4} />
            ) : savedProducts.length > 0 ? (
              <ProductGrid products={savedProducts} />
            ) : (
              <div className="text-center py-12 bg-muted/30 rounded-xl">
                <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">لا توجد محفوظات</h3>
                <p className="text-muted-foreground mb-4">لم تقم بحفظ أي منتجات بعد</p>
                <Button asChild variant="outline">
                  <Link to="/">تصفح المنتجات</Link>
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
        )}

      </div>
    </Layout>
  );
};

export default Profile;
