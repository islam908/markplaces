import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RefreshCw, Bell, Eye, ArrowUpCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { bumpProductApi } from '@/services/profileService';
import { mapApiProduct } from '@/contexts/ProductsContext';
import { Product } from '@/data/mockData';
import { extractErrorMessage } from '@/lib/api';

interface RefreshAdDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
  onRefreshed: (updatedProduct: Product) => void;
}

const RefreshAdDialog = ({ open, onOpenChange, product, onRefreshed }: RefreshAdDialogProps) => {
  const { toast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Check if bump is allowed (3 days since last bump, or from publish date if never bumped)
  const bumpReference = product.lastBumpDate
    ? new Date(product.lastBumpDate)
    : new Date(product.publishedDate);
  const now = new Date();
  const daysSinceReference = (now.getTime() - bumpReference.getTime()) / (1000 * 60 * 60 * 24);
  const canBump = daysSinceReference >= 3;
  const nextBumpDate = new Date(bumpReference.getTime() + 3 * 24 * 60 * 60 * 1000);

  const formatRemainingTime = () => {
    const diff = nextBumpDate.getTime() - now.getTime();
    if (diff <= 0) return '';
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    if (days > 0) return `${days} يوم و ${hours} ساعة`;
    return `${hours} ساعة`;
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const raw = await bumpProductApi(product.id);
      const updated = mapApiProduct(raw);
      onRefreshed(updated);
      toast({
        title: 'تم تحديث الإعلان بنجاح ✅',
        description: 'سيظهر إعلانك في أول صفحة وتم إرسال إشعارات للمهتمين',
      });
      onOpenChange(false);
    } catch (err: any) {
      const msg = extractErrorMessage(err) || 'فشل في تحديث الإعلان';
      toast({
        title: 'خطأ',
        description: msg,
        variant: 'destructive',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-xl text-center">تحديث الإعلان</DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            قم بتحديث إعلانك لزيادة فرص البيع
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Benefits */}
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
              <Bell className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">🎯 إشعار فوري للمهتمين</p>
                <p className="text-xs text-muted-foreground mt-1">
                  سيتم إرسال إشعار فوري لكل شخص قام بمشاركة رابط منتجك أو أضافه للمفضلة لتذكيره به.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
              <Eye className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">👁️ الاحتفاظ بالرصيد</p>
                <p className="text-xs text-muted-foreground mt-1">
                  ستحتفظ بكل المشاهدات واللايكات السابقة، مما يعطي المشتري الجديد ثقة أكبر بمنتجك.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800">
              <ArrowUpCircle className="h-5 w-5 text-purple-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">🔝 العودة للقمة</p>
                <p className="text-xs text-muted-foreground mt-1">
                  سيظهر إعلانك في أول صفحة "Marktplace" كأنه إعلان جديد تماماً.
                </p>
              </div>
            </div>
          </div>

          {/* Cooldown notice */}
          {!canBump && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-center">
              <p className="text-sm text-amber-700 dark:text-amber-400">
                ⏳ يمكنك تحديث الإعلان بعد <span className="font-bold">{formatRemainingTime()}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                يمكن تحديث الإعلان مرة كل 3 أيام
              </p>
            </div>
          )}

          {/* Action Button */}
          <Button
            className="w-full gap-2"
            size="lg"
            onClick={handleRefresh}
            disabled={!canBump || isRefreshing}
          >
            {isRefreshing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <RefreshCw className="h-5 w-5" />
            )}
            {isRefreshing ? 'جاري التحديث...' : canBump ? 'تحديث الإعلان الآن' : 'غير متاح حالياً'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RefreshAdDialog;
