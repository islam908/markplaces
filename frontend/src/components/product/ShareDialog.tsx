import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Product } from '@/data/mockData';
import { Copy, Check, Share2 } from 'lucide-react';
import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { shareProductApi } from '@/services/productsService';

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
}

const ShareDialog = ({ open, onOpenChange, product }: ShareDialogProps) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-DZ').format(price);
  };

  const frontUrl = import.meta.env.VITE_FRONT_URL || window.location.origin;
  const productUrl = `${frontUrl}/product/${product.id}`;

  const shareTitle = product.title;
  const shareDescription = `السعر: ${formatPrice(product.price)} د.ج — ${product.location.split(' - ')[0]}`;
  const shareText = `🪑 ${shareTitle}\n💰 ${shareDescription}\n🔗 ${productUrl}`;

  // Build WhatsApp deep-link: prefer api.whatsapp.com (opens app directly on mobile)
  const whatsappUrl = /Android|iPhone|iPad/i.test(navigator.userAgent)
    ? `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`
    : `https://web.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;

  /** Fire-and-forget share tracking */
  const trackShare = useCallback(
    (method: 'whatsapp' | 'copy_link' | 'native') => {
      shareProductApi(product.id, method).catch(() => {});
    },
    [product.id],
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      setCopied(true);
      toast({ title: 'تم النسخ', description: 'تم نسخ الرابط بنجاح' });
      setTimeout(() => setCopied(false), 2000);
      // Copying is not counted as a share
    } catch {
      toast({ title: 'خطأ', description: 'فشل نسخ الرابط', variant: 'destructive' });
    }
  };

  const handleWhatsApp = () => {
    trackShare('whatsapp');
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  /** Use the browser Web Share API (available on most mobile browsers) */
  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: shareTitle,
        text: shareDescription,
        url: productUrl,
      });
      trackShare('native');
    } catch {
      // User cancelled or API unavailable – do nothing
    }
  };

  const supportsNativeShare = typeof navigator.share === 'function';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">مشاركة المنتج</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* WhatsApp-style Preview Card */}
          <div className="border border-border rounded-xl overflow-hidden bg-muted/30">
            {/* Preview Image */}
            <div className="aspect-video overflow-hidden bg-muted">
              <img
                src={product.images[0]}
                alt={product.title}
                className="h-full w-full object-cover"
              />
            </div>
            
            {/* Preview Content */}
            <div className="p-4 space-y-2 bg-card">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="text-primary font-medium">{import.meta.env.VITE_APP_NAME}</span>
              </div>
              <h3 className="font-bold text-foreground line-clamp-2">
                {product.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {shareDescription}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            {/* Primary: WhatsApp */}
            <Button
              onClick={handleWhatsApp}
              className="w-full gap-2 bg-[#25D366] hover:bg-[#1da851] text-white"
              size="lg"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              شارك على واتساب
            </Button>

            <div className="flex gap-2">
              {/* Copy link */}
              <Button
                onClick={handleCopyLink}
                variant="outline"
                className="flex-1 gap-2"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    تم النسخ
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    نسخ الرابط
                  </>
                )}
              </Button>

              {/* Native share (mobile) */}
              {supportsNativeShare && (
                <Button
                  onClick={handleNativeShare}
                  variant="outline"
                  className="flex-1 gap-2"
                >
                  <Share2 className="h-4 w-4" />
                  مشاركة أخرى
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareDialog;
