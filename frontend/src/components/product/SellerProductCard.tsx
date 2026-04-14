import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Heart, RefreshCw, Eye, CheckCircle2, Share2, Trash2, Pencil, AlertTriangle, Clock } from 'lucide-react';
import { Product } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import MarkAsSoldDialog from './MarkAsSoldDialog';
import DeleteListingDialog from './DeleteListingDialog';
import RefreshAdDialog from './RefreshAdDialog';
import { DeleteReason } from '@/contexts/DeletionLogsContext';

interface SellerProductCardProps {
  product: Product;
  onBump: (productId: string) => void;
  onMarkAsSold?: (productId: string, soldViaPlatform: boolean) => void;
  onDelete?: (productId: string, reason: DeleteReason) => void;
  onProductUpdated?: (updatedProduct: Product) => void;
}

const SellerProductCard = ({ product, onBump, onMarkAsSold, onDelete, onProductUpdated }: SellerProductCardProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const likesCount = product.likesCount ?? 0;
  const [isSoldDialogOpen, setIsSoldDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isRefreshDialogOpen, setIsRefreshDialogOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(product);

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/add-product?edit=${product.id}`);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-DZ').format(price);
  };

  // Calculate if listing is expired (15 days)
  const expiresAt = currentProduct.expiresAt ? new Date(currentProduct.expiresAt) : null;
  const now = new Date();
  const isExpired = expiresAt ? now >= expiresAt : false;

  // Calculate bump cooldown (3 days from last bump, or from publish date if never bumped)
  const bumpReference = currentProduct.lastBumpDate
    ? new Date(currentProduct.lastBumpDate)
    : new Date(currentProduct.publishedDate);
  const daysSinceReference = (now.getTime() - bumpReference.getTime()) / (1000 * 60 * 60 * 24);
  const canBump = daysSinceReference >= 3;
  const daysUntilBump = Math.max(1, Math.ceil(3 - daysSinceReference));

  const handleBump = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    onBump(product.id);
    toast({
      title: 'تم تحديث إعلانك بنجاح',
      description: 'سيظهر إعلانك في أعلى القائمة الآن',
    });
  };

  const handleMarkAsSold = (soldViaPlatform: boolean) => {
    onMarkAsSold?.(product.id, soldViaPlatform);
    toast({
      title: 'تم تحديث حالة الإعلان',
      description: 'تم وضع علامة "مباع" على إعلانك',
    });
  };

  const handleDelete = (productId: string, reason: DeleteReason) => {
    onDelete?.(productId, reason);
  };

  return (
    <div dir="rtl" className={cn(
      "group bg-card rounded-xl overflow-hidden border border-border transition-all duration-300 hover:shadow-soft-lg hover:border-primary/30",
      product.isSold && "opacity-75",
      isExpired && !product.isSold && "border-warning/50 opacity-80"
    )}>
      {/* Image Container */}
      <Link to={`/product/${product.id}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={product.images[0]}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          
          {/* Stats Badges */}
          <div className="absolute top-3 start-3 flex flex-col gap-2">
            <div className="px-2 py-1.5 rounded-full bg-background/80 backdrop-blur-sm flex items-center gap-1">
              <Heart className="h-4 w-4 text-destructive" />
              <span className="text-xs font-medium">{likesCount}</span>
            </div>
            <div className="px-2 py-1.5 rounded-full bg-background/80 backdrop-blur-sm flex items-center gap-1">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium">{product.viewCount || 0}</span>
            </div>
            <div className="px-2 py-1.5 rounded-full bg-background/80 backdrop-blur-sm flex items-center gap-1">
              <Share2 className="h-4 w-4 text-share" />
              <span className="text-xs font-medium">{product.shareCount || 0}</span>
            </div>
          </div>

          {/* Category Badge */}
          <div className="absolute bottom-3 end-3 px-3 py-1 rounded-full bg-background/80 backdrop-blur-sm text-xs font-medium">
            {product.categoryName ?? product.category}
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 space-y-3">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.title}
          </h3>
        </Link>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary">
            {formatPrice(product.price)} د.ج
          </span>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="truncate max-w-[80px]">{product.location.split(' - ')[0]}</span>
          </div>
        </div>

        {/* Bump & Sold Buttons */}
        <div className="pt-2 border-t border-border space-y-2">
          {!product.isSold ? (
            <>
              {/* Expiry Warning */}
              {isExpired && (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-warning/10 text-warning text-xs font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>انتهت مدة الإعلان - قم بتحديثه ليظهر مجدداً</span>
                </div>
              )}
              {/* Edit Button */}
              <Button
                onClick={handleEdit}
                variant="outline"
                className="w-full gap-2"
                size="sm"
              >
                <Pencil className="h-4 w-4" />
                تعديل الإعلان
              </Button>
              {/* Refresh / Bump Button */}
              {canBump ? (
                <Button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsRefreshDialogOpen(true);
                  }}
                  variant={isExpired ? "default" : "outline"}
                  className={cn(
                    "w-full gap-2",
                    isExpired && "bg-warning text-warning-foreground hover:bg-warning/90"
                  )}
                  size="sm"
                >
                  <RefreshCw className="h-4 w-4" />
                  تحديث الإعلان
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="w-full gap-2 opacity-60 cursor-default"
                  size="sm"
                  disabled
                >
                  <Clock className="h-4 w-4" />
                  متاح خلال {daysUntilBump} يوم
                </Button>
              )}
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsSoldDialogOpen(true);
                }}
                variant="outline"
                className="w-full gap-2"
                size="sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                تم البيع
              </Button>
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDeleteDialogOpen(true);
                }}
                variant="ghost"
                className="w-full gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                size="sm"
              >
                <Trash2 className="h-4 w-4" />
                حذف الإعلان
              </Button>
            </>
          ) : (
            <div className="flex items-center justify-center gap-2 py-2 text-primary font-medium">
              <CheckCircle2 className="h-5 w-5" />
              <span>مباع</span>
            </div>
          )}
        </div>
      </div>

      {/* Mark as Sold Dialog */}
      <MarkAsSoldDialog
        open={isSoldDialogOpen}
        onOpenChange={setIsSoldDialogOpen}
        productId={product.id}
        productTitle={product.title}
        productPrice={product.price}
        onConfirmSold={handleMarkAsSold}
      />

      {/* Delete Listing Dialog */}
      <DeleteListingDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        productId={product.id}
        productTitle={product.title}
        productPrice={product.price}
        onConfirmDelete={handleDelete}
      />

      {/* Refresh Ad Dialog */}
      <RefreshAdDialog
        open={isRefreshDialogOpen}
        onOpenChange={setIsRefreshDialogOpen}
        product={currentProduct}
        onRefreshed={(updated) => {
          setCurrentProduct(updated);
          onProductUpdated?.(updated);
        }}
      />
    </div>
  );
};

export default SellerProductCard;
