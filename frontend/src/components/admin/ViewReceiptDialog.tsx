import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, ExternalLink } from 'lucide-react';

interface ViewReceiptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  receiptImage: string;
  senderName: string;
  amount: number;
  productTitle: string;
}

const ViewReceiptDialog = ({
  open,
  onOpenChange,
  receiptImage,
  senderName,
  amount,
  productTitle,
}: ViewReceiptDialogProps) => {
  const handleOpenInNewTab = () => {
    window.open(receiptImage, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>إيصال التحويل</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Receipt Details */}
          <div className="grid grid-cols-3 gap-4 text-sm bg-muted/50 p-3 rounded-lg">
            <div>
              <p className="text-muted-foreground">المحوّل</p>
              <p className="font-medium">{senderName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">المبلغ</p>
              <p className="font-medium text-primary">{amount} د.ج</p>
            </div>
            <div>
              <p className="text-muted-foreground">الإعلان</p>
              <p className="font-medium truncate">{productTitle}</p>
            </div>
          </div>

          {/* Receipt Image */}
          <div className="relative rounded-lg overflow-hidden bg-muted aspect-[4/3]">
            <img
              src={receiptImage}
              alt="إيصال التحويل"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenInNewTab}
              className="gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              فتح في تبويب جديد
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewReceiptDialog;
