 import { useState } from 'react';
 import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
   DialogFooter,
 } from '@/components/ui/dialog';
 import { Button } from '@/components/ui/button';
 import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
 } from '@/components/ui/select';
 import { Label } from '@/components/ui/label';
 import { useToast } from '@/hooks/use-toast';
 import { useDeletionLogs } from '@/contexts/DeletionLogsContext';
 import { useAuth } from '@/contexts/AuthContext';
 import { DeleteReason } from '@/contexts/DeletionLogsContext';

 interface DeleteListingDialogProps {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   productId: string;
   productTitle: string;
   productPrice: number;
   onConfirmDelete: (productId: string, reason: DeleteReason) => void;
 }

 const DeleteListingDialog = ({
   open,
   onOpenChange,
   productId,
   productTitle,
   productPrice,
   onConfirmDelete,
 }: DeleteListingDialogProps) => {
   const { toast } = useToast();
   const { addDeletionLog } = useDeletionLogs();
   const { currentUser } = useAuth();
   const [reason, setReason] = useState<DeleteReason | ''>('');

   const handleConfirm = () => {
     if (!reason) {
       toast({
         title: 'يرجى اختيار سبب الحذف',
         variant: 'destructive',
       });
       return;
     }

     // Log the deletion with reason
     if (currentUser) {
       addDeletionLog({
         productId,
         productTitle,
         productPrice,
         sellerId: currentUser.id,
         sellerName: currentUser.username,
         reason,
       });
     }

     onConfirmDelete(productId, reason);
     toast({
       title: 'تم حذف الإعلان بنجاح',
     });
     onOpenChange(false);
     setReason('');
   };

   const handleCancel = () => {
     setReason('');
     onOpenChange(false);
   };

   return (
     <Dialog open={open} onOpenChange={onOpenChange}>
       <DialogContent className="sm:max-w-md" dir="rtl">
         <DialogHeader className="space-y-4">
           <DialogTitle className="text-right text-base font-medium pt-2">
             حذف الإعلان: {productTitle}
           </DialogTitle>
         </DialogHeader>

         <div className="space-y-4 py-4">
           <div className="space-y-2">
             <Label htmlFor="delete-reason">ما هو سبب حذف الإعلان؟</Label>
             <Select
               value={reason}
               onValueChange={(value: DeleteReason) => setReason(value)}
             >
               <SelectTrigger id="delete-reason" className="w-full">
                 <SelectValue placeholder="اختر السبب..." />
               </SelectTrigger>
               <SelectContent>
                 <SelectItem value="sold_platform">تم البيع عن طريق Marktplace</SelectItem>
                 <SelectItem value="sold_external">تم البيع خارج الموقع</SelectItem>
                 <SelectItem value="changed_mind">تراجعت عن البيع</SelectItem>
                 <SelectItem value="other">سبب آخر</SelectItem>
               </SelectContent>
             </Select>
           </div>
         </div>

         <DialogFooter className="flex gap-2 sm:gap-2">
           <Button variant="outline" onClick={handleCancel}>
             إلغاء
           </Button>
           <Button variant="destructive" onClick={handleConfirm}>
             تأكيد الحذف
           </Button>
         </DialogFooter>
       </DialogContent>
     </Dialog>
   );
 };

 export default DeleteListingDialog;