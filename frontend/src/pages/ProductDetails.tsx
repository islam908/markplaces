import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import HorizontalProductList from '@/components/product/HorizontalProductList';
import ProductGrid from '@/components/product/ProductGrid';
import ChatDialog from '@/components/chat/ChatDialog';
import EditProductDialog from '@/components/product/EditProductDialog';
import ShareDialog from '@/components/product/ShareDialog';
import RefreshAdDialog from '@/components/product/RefreshAdDialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Product,
} from '@/data/mockData';
import { MapPin, Calendar, MessageCircle, Share2, Heart, ChevronLeft, ChevronRight, Edit, Ruler, Play, Image as ImageIcon, Eye, RefreshCw, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { fetchProductApi, fetchProductsApi, toggleLikeApi } from '@/services/productsService';
import { mapApiProduct } from '@/contexts/ProductsContext';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { currentUser, isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [sellerOtherProducts, setSellerOtherProducts] = useState<Product[]>([]);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isRefreshOpen, setIsRefreshOpen] = useState(false);
  const [activeMediaTab, setActiveMediaTab] = useState<'images' | 'video'>('images');

  const isOwner = isAuthenticated && currentUser?.id === product?.sellerId;

  // Fetch product from API
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setCurrentImageIndex(0);
    fetchProductApi(id)
      .then((raw) => {
        const p = mapApiProduct(raw);
        setProduct(p);
        setIsLiked(p.isLiked ?? false);
        setLikesCount(p.likesCount ?? 0);

        // Fetch seller's other products
        fetchProductsApi({ seller_id: String(raw.sellerId), per_page: 10 })
          .then((res) => {
            setSellerOtherProducts(
              res.data.map(mapApiProduct).filter((sp) => sp.id !== String(raw.id)),
            );
          })
          .catch(() => {});

        // Fetch similar products by category
        if (raw.category) {
          fetchProductsApi({ category_slug: raw.category, per_page: 10 })
            .then((res) => {
              setSimilarProducts(
                res.data.map(mapApiProduct).filter((sp) => sp.id !== String(raw.id)),
              );
            })
            .catch(() => {});
        }
      })
      .catch(() => setProduct(undefined))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <div className="animate-pulse space-y-4 max-w-2xl mx-auto">
            <div className="bg-muted rounded-xl aspect-square max-w-lg mx-auto" />
            <div className="h-6 bg-muted rounded w-3/4 mx-auto" />
            <div className="h-8 bg-muted rounded w-1/3 mx-auto" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">المنتج غير موجود</h1>
          <Link to="/" className="text-primary hover:underline">
            العودة للرئيسية
          </Link>
        </div>
      </Layout>
    );
  }

  // Build a seller-like object from the product's embedded seller data
  const seller = product.seller
    ? {
        id: product.seller.id,
        username: product.seller.name || product.seller.username,
        avatar: product.seller.avatar ?? '',
        joinDate: product.seller.joinDate ?? product.publishedDate,
        email: '',
        isBanned: false,
      }
    : undefined;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-DZ').format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-DZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  const formatLocation = () => {
    const city = product.location.split(' - ')[0];
    if (product.district) {
      return `${city} - ${product.district}`;
    }
    return product.location;
  };

  return (
    <Layout>
      <div className="container py-6 relative">
        {/* Owner Stats Bar */}
        {isOwner && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-card/95 backdrop-blur-md border border-border rounded-2xl shadow-soft-lg px-4 sm:px-6 py-3 max-w-[calc(100vw-2rem)]">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-muted">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{product.viewCount || 0}</p>
                  <p className="text-xs text-muted-foreground">مشاهدة</p>
                </div>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-destructive/10">
                  <Heart className="h-4 w-4 text-destructive" />
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{likesCount}</p>
                  <p className="text-xs text-muted-foreground">إعجاب</p>
                </div>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-primary/10">
                  <Share2 className="h-4 w-4 text-primary" />
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{product.shareCount ?? 0}</p>
                  <p className="text-xs text-muted-foreground">مشاركة</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary transition-colors">الرئيسية</Link>
          <ChevronLeft className="h-4 w-4" />
          <Link to={`/?category=${product.category}`} className="hover:text-primary transition-colors">
            {product.categoryName ?? product.category}
          </Link>
          <ChevronLeft className="h-4 w-4" />
          <span className="text-foreground truncate max-w-[200px]">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image/Video Gallery */}
          <div className="space-y-4">
            {/* Media Tabs (if video exists) */}
            {product.videoUrl && (
              <Tabs value={activeMediaTab} onValueChange={(v) => setActiveMediaTab(v as 'images' | 'video')} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="images" className="gap-2">
                    <ImageIcon className="h-4 w-4" />
                    الصور
                  </TabsTrigger>
                  <TabsTrigger value="video" className="gap-2">
                    <Play className="h-4 w-4" />
                    الفيديو
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            {/* Images View */}
            {(!product.videoUrl || activeMediaTab === 'images') && (
              <>
                <div className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                  <img
                    src={product.images[currentImageIndex]}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                  
                  {product.images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                    </>
                  )}

                  {/* Image indicators */}
                  {product.images.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {product.images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={cn(
                            'h-2 w-2 rounded-full transition-all',
                            index === currentImageIndex
                              ? 'w-6 bg-primary'
                              : 'bg-background/60 hover:bg-background'
                          )}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Thumbnails */}
                {product.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {product.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={cn(
                          'flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all',
                          index === currentImageIndex
                            ? 'border-primary'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        )}
                      >
                        <img
                          src={image}
                          alt={`${product.title} - ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Video View */}
            {product.videoUrl && activeMediaTab === 'video' && (
              <div className="aspect-square rounded-xl overflow-hidden bg-muted">
                <video
                  src={product.videoUrl}
                  controls
                  className="h-full w-full object-cover"
                  poster={product.images[0]}
                >
                  متصفحك لا يدعم تشغيل الفيديو
                </video>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-3">
                {product.categoryName ?? product.category}
              </Badge>
              <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
              <p className="text-4xl font-bold text-primary">
                {formatPrice(product.price)} <span className="text-lg">د.ج</span>
              </p>
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>{formatLocation()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(product.publishedDate)}</span>
              </div>
            </div>

            <div className="prose prose-sm max-w-none">
              <h3 className="text-lg font-semibold mb-2">الوصف</h3>
              <p className="text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            {/* Contact Phone */}
            {product.contactPhone && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50 border border-border">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">رقم التواصل:</span>
                <a href={`tel:${product.contactPhone}`} className="text-primary hover:underline font-semibold" dir="ltr">
                  {product.contactPhone}
                </a>
              </div>
            )}

            {/* Seller Info */}
            {seller && (
              <Link to={`/seller/${seller.id}`} className="block p-4 rounded-xl bg-muted/50 border border-border hover:bg-muted/80 transition-colors">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">البائع</h3>
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={seller.avatar} alt={seller.username} />
                    <AvatarFallback>{seller.username.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold hover:text-primary transition-colors">{seller.username}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      عضو منذ {formatDate(seller.joinDate)}
                    </p>
                  </div>
                </div>
              </Link>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              {isOwner ? (
                <>
                  <Button className="flex-1 gap-2" size="lg" onClick={() => setIsEditOpen(true)}>
                    <Edit className="h-5 w-5" />
                    <span>تعديل الإعلان</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setIsRefreshOpen(true)}
                    className="gap-2"
                  >
                    <RefreshCw className="h-5 w-5" />
                    <span>تحديث</span>
                  </Button>
                </>
              ) : (
                <Button className="flex-1 gap-2" size="lg" onClick={() => setIsChatOpen(true)}>
                  <MessageCircle className="h-5 w-5" />
                  <span>تواصل مع البائع</span>
                </Button>
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={async () => {
                  if (!isAuthenticated) return;
                  try {
                    const res = await toggleLikeApi(product.id);
                    setIsLiked(res.liked);
                    setLikesCount((c) => (res.liked ? c + 1 : Math.max(0, c - 1)));
                  } catch { /* ignore */ }
                }}
                className={cn(isLiked && 'text-destructive border-destructive')}
              >
                <Heart className={cn('h-5 w-5', isLiked && 'fill-current')} />
              </Button>
              <Button variant="outline" size="lg" onClick={() => {
                setIsShareOpen(true);
              }} className="gap-2">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Seller's Other Products */}
        {sellerOtherProducts.length > 0 && (
          <HorizontalProductList
            products={sellerOtherProducts}
            title="المزيد من هذا البائع"
          />
        )}

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <div className="py-8">
            <ProductGrid products={similarProducts.slice(0, 4)} title="منتجات مشابهة" />
          </div>
        )}
      </div>

      {/* Chat Dialog */}
      {seller && (
        <ChatDialog
          open={isChatOpen}
          onOpenChange={setIsChatOpen}
          seller={seller}
          product={product}
        />
      )}

      {/* Edit Product Dialog */}
      {product && isOwner && (
        <EditProductDialog
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          product={product}
          onSave={(updatedProduct) => setProduct(updatedProduct)}
        />
      )}

      {/* Share Dialog */}
      <ShareDialog
        open={isShareOpen}
        onOpenChange={setIsShareOpen}
        product={product}
      />

      {/* Refresh Ad Dialog */}
      {product && isOwner && (
        <RefreshAdDialog
          open={isRefreshOpen}
          onOpenChange={setIsRefreshOpen}
          product={product}
          onRefreshed={(updatedProduct) => setProduct(updatedProduct)}
        />
      )}
    </Layout>
  );
};

export default ProductDetails;
