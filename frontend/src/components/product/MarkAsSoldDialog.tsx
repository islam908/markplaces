import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

interface MarkAsSoldDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productTitle: string;
  productPrice: number;
  onConfirmSold: (soldViaPlatform: boolean) => void;
}

const MarkAsSoldDialog = ({
  open,
  onOpenChange,
  productId,
  productTitle,
  productPrice,
  onConfirmSold,
}: MarkAsSoldDialogProps) => {

  const handleConfirm = () => {
    onConfirmSold(false);
    onOpenChange(false);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>تأكيد بيع المنتج</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <span className="block">
              هل تم بيع هذا المنتج؟
            </span>
            <span className="block font-medium text-foreground">
              "{productTitle}"
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex justify-center py-4">
          <Button
            variant="outline"
            className="h-auto py-6 px-8 flex-col gap-3 border-2 hover:border-primary hover:bg-primary/5"
            onClick={handleConfirm}
          >
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="font-semibold">نعم، تم البيع</p>
            </div>
          </Button>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel}>إلغاء</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default MarkAsSoldDialog;
