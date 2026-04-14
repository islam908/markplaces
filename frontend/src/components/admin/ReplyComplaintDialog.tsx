import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Send, User, Package, Headset } from 'lucide-react';
import { Complaint, getIssueTypeLabel } from '@/contexts/ComplaintsContext';
import { useChats, ADMIN_SUPPORT } from '@/contexts/ChatsContext';
import { toast } from '@/hooks/use-toast';

interface ReplyComplaintDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  complaint: Complaint | null;
  onSendReply: (complaintId: string, reply: string) => void;
}

const ReplyComplaintDialog = ({
  open,
  onOpenChange,
  complaint,
  onSendReply,
}: ReplyComplaintDialogProps) => {
  const [reply, setReply] = useState('');
  const [isSending, setIsSending] = useState(false);
  const { addSupportMessage } = useChats();

  if (!complaint) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-DZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleSend = async () => {
    if (!reply.trim()) return;

    setIsSending(true);
    // Simulate sending delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    // Send message to user's inbox
    addSupportMessage(complaint.userId, complaint.id, reply);
    
    // Update complaint status
    onSendReply(complaint.id, reply);
    
    // Show success toast
    toast({
      title: "تم إرسال الرد بنجاح",
      description: "تم إرسال الرد إلى صندوق رسائل العميل بنجاح",
    });
    
    setReply('');
    setIsSending(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            الرد على الشكوى #{complaint.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Complaint Info */}
          <div className="p-4 rounded-xl bg-muted/50 border border-border space-y-3">
            {/* User Info */}
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{complaint.username || 'مستخدم غير معروف'}</p>
                <p className="text-xs text-muted-foreground">ID: {complaint.userId}</p>
              </div>
              <Badge variant={complaint.status === 'pending' ? 'secondary' : 'default'} className="mr-auto">
                {complaint.status === 'pending' ? 'جديد' : 'تم الحل'}
              </Badge>
            </div>

            {/* Issue Type */}
            <div className="flex items-center gap-2">
              <Badge variant={complaint.issueType === 'fraud' ? 'destructive' : 'outline'}>
                {getIssueTypeLabel(complaint.issueType)}
              </Badge>
            </div>

            {/* Product Info */}
            {complaint.productId && (
              <div className="flex items-center gap-3 p-2 rounded-lg bg-background">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">إعلان #{complaint.productId}</span>
              </div>
            )}

            {/* Complaint Details */}
            <div>
              <p className="text-xs text-muted-foreground mb-1">الموضوع:</p>
              <p className="text-sm font-medium">{complaint.subject}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">التفاصيل:</p>
              <p className="text-sm">{complaint.message}</p>
            </div>

            <p className="text-xs text-muted-foreground">
              تاريخ الشكوى: {formatDate(complaint.date)}
            </p>
          </div>

          {/* Previous Reply */}
          {complaint.adminReply && (
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-xs text-primary font-medium mb-1">الرد السابق:</p>
              <p className="text-sm">{complaint.adminReply}</p>
            </div>
          )}

          {/* Reply Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">رسالة الرد للعميل:</label>
            <Textarea
              placeholder="اكتب ردك هنا... سيتم إرسال هذا الرد للعميل عبر المنصة"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            إلغاء
          </Button>
          <Button
            onClick={handleSend}
            disabled={!reply.trim() || isSending}
            className="gap-2"
          >
            {isSending ? (
              <>جاري الإرسال...</>
            ) : (
              <>
                <Send className="h-4 w-4" />
                إرسال الرد
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReplyComplaintDialog;
