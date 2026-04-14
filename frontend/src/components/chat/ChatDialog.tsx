import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send } from 'lucide-react';
import { User, Product } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { useChats } from '@/contexts/ChatsContext';
import { useAuth } from '@/contexts/AuthContext';
import { extractErrorMessage } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface ChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seller: User;
  product: Product;
}

const ChatDialog = ({ open, onOpenChange, seller, product }: ChatDialogProps) => {
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { startChat } = useChats();
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;
    setSending(true);
    try {
      await startChat(product.id, seller.id, newMessage.trim());
      setSent(true);
      setNewMessage('');
      toast({ title: 'تم إرسال الرسالة بنجاح' });
      onOpenChange(false);
    } catch (err) {
      toast({
        title: 'خطأ',
        description: extractErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[80vh] flex flex-col">
        <DialogHeader className="border-b border-border pb-4">
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={seller.avatar} alt={seller.username} />
              <AvatarFallback>{seller.username.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="text-right">
              <p className="font-semibold">{seller.username}</p>
              <p className="text-xs text-muted-foreground font-normal">
                {product.title}
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Input Area */}
        <div className="py-4 space-y-3 min-h-[200px] flex flex-col justify-end">
          <p className="text-sm text-muted-foreground text-center">
            أرسل رسالة للبائع بخصوص هذا المنتج
          </p>
          <div className="flex gap-2">
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="اكتب رسالتك..."
              className="min-h-[44px] max-h-[100px] resize-none"
              rows={2}
            />
            <Button
              onClick={handleSend}
              disabled={!newMessage.trim() || sending}
              size="icon"
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChatDialog;
