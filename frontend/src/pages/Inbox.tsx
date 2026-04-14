import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import ChatSafetyBanner from '@/components/chat/ChatSafetyBanner';
import { useAuth } from '@/contexts/AuthContext';
import { useChats, ADMIN_SUPPORT, type Chat, type Message } from '@/contexts/ChatsContext';
import { ArrowRight, Send, Headset, ShieldCheck, Trash2, Check, CheckCheck, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { toast } from '@/hooks/use-toast';

/* ── Read receipt checkmarks (WhatsApp-style) ── */
const ReadReceipt = ({ message, isMe }: { message: Message; isMe: boolean }) => {
  if (!isMe) return null;
  const isRead = message.isRead || !!message.readAt;
  return (
    <span className="inline-flex items-center ms-1">
      <CheckCheck
        className={cn(
          'h-3.5 w-3.5',
          isRead ? 'text-blue-400' : 'text-primary-foreground/50'
        )}
      />
    </span>
  );
};

const Inbox = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const { chats, addMessage, deleteChat, getChatsForUser, loadMessages } = useChats();
  const isMobile = useIsMobile();
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [chatToDelete, setChatToDelete] = useState<string | null>(null);

  // Get chats for the current user only
  const userChats = currentUser ? getChatsForUser(currentUser.id) : [];

  // Group chats by product
  const chatsByProduct = useMemo(() => {
    const groups: Record<string, { productId: string; productTitle: string; productImage: string; chats: Chat[]; isAdminGroup?: boolean }> = {};
    userChats.forEach((chat) => {
      const isAdmin = chat.isAdminChat || chat.participants.some(p => p.isAdmin);
      const key = isAdmin ? '__admin__' : (chat.productId || '__no_product__');
      if (!groups[key]) {
        groups[key] = {
          productId: isAdmin ? '' : (chat.productId || ''),
          productTitle: isAdmin ? 'رسائل الإدارة' : (chat.productTitle || 'بدون منتج'),
          productImage: isAdmin ? '' : (chat.productImage || ''),
          chats: [],
          isAdminGroup: isAdmin,
        };
      }
      groups[key].chats.push(chat);
    });
    // Put admin group first
    const values = Object.values(groups);
    values.sort((a, b) => (a.isAdminGroup ? -1 : 0) - (b.isAdminGroup ? -1 : 0));
    return values;
  }, [userChats]);

  // Set initial selected chat when chats load
  useEffect(() => {
    if (userChats.length > 0 && !selectedChat) {
      const first = userChats[0];
      setSelectedChat(first);
      loadMessages(first.id);
    }
  }, [userChats.length]);

  // Update selectedChat when chats change (e.g., new message added)
  useEffect(() => {
    if (selectedChat) {
      const updatedChat = userChats.find(c => c.id === selectedChat.id);
      if (updatedChat) {
        setSelectedChat(updatedChat);
      }
    }
  }, [chats]);

  const handleSelectChat = (chat: Chat) => {
    setSelectedChat(chat);
    if (isMobile) setMobileView('chat');
    if (chat.messages.length === 0) {
      loadMessages(chat.id);
    }
  };

  if (!isAuthenticated) {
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

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `منذ ${days} يوم`;
    if (hours > 0) return `منذ ${hours} ساعة`;
    return 'الآن';
  };

  const getOtherParticipant = (chat: Chat) => {
    return chat.participants.find(p => p.id !== currentUser?.id) || chat.participants[0];
  };

  const isAdminChat = (chat: Chat) => {
    return chat.isAdminChat || chat.participants.some(p => p.id === ADMIN_SUPPORT.id || p.isAdmin);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedChat) return;

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      senderId: currentUser?.id || 'user1',
      text: newMessage,
      timestamp: new Date().toISOString(),
      isRead: false,
      readAt: null,
    };

    addMessage(selectedChat.id, newMsg);
    setNewMessage('');
  };

  const handleDeleteChat = (chatId: string) => {
    deleteChat(chatId);
    if (selectedChat?.id === chatId) {
      setSelectedChat(null);
    }
    setChatToDelete(null);
    toast({
      title: "تم حذف المحادثة بنجاح",
    });
  };

  return (
    <Layout>
      <div className="container py-4" dir="rtl">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة للرئيسية</span>
        </Link>

        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-soft h-[calc(100vh-200px)] min-h-[500px] flex">
          {/* ───── Chat List – Right Side (grouped by product) ───── */}
          <div className={cn(
            'flex flex-col min-h-0',
            isMobile ? 'w-full' : 'w-80 border-s border-border',
            isMobile && mobileView === 'chat' && 'hidden'
          )}>
            <div className="p-4 border-b border-border">
              <h2 className="font-bold text-lg">الرسائل</h2>
            </div>
            <ScrollArea className="flex-1 min-h-0">
              {userChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Send className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">لا توجد رسائل</h3>
                  <p className="text-muted-foreground text-sm max-w-[200px]">
                    ستظهر هنا محادثاتك مع البائعين والمشترين
                  </p>
                </div>
              ) : (
                chatsByProduct.map((group) => (
                  <div key={group.productId || (group.isAdminGroup ? '__admin__' : '__no_product__')}>
                    {/* Product group header */}
                    <div className={cn(
                      "flex items-center gap-2 px-4 py-2 border-b border-border sticky top-0 z-10",
                      group.isAdminGroup ? "bg-amber-50/80 dark:bg-amber-950/30" : "bg-muted/60"
                    )}>
                      {group.isAdminGroup ? (
                        <ShieldCheck className="h-4 w-4 text-amber-500 flex-shrink-0" />
                      ) : group.productImage ? (
                        <img
                          src={group.productImage}
                          alt={group.productTitle}
                          className="h-7 w-7 rounded object-cover flex-shrink-0"
                        />
                      ) : (
                        <Package className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      )}
                      {group.isAdminGroup ? (
                        <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 truncate">
                          {group.productTitle}
                        </span>
                      ) : (
                        <Link
                          to={group.productId ? `/product/${group.productId}` : '#'}
                          className="text-xs font-semibold text-primary truncate hover:underline"
                        >
                          {group.productTitle}
                        </Link>
                      )}
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 ms-auto flex-shrink-0">
                        {group.chats.length}
                      </Badge>
                    </div>

                    {/* Chats under this product */}
                    {group.chats.map((chat) => {
                      const otherParticipant = getOtherParticipant(chat);
                      const isAdmin = isAdminChat(chat);
                      return (
                        <div
                          key={chat.id}
                          onClick={() => handleSelectChat(chat)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleSelectChat(chat); }}
                          className={cn(
                            'w-full flex items-center gap-3 p-3 ps-6 border-b border-border cursor-pointer hover:bg-muted/50 transition-colors',
                            selectedChat?.id === chat.id && 'bg-muted',
                            isAdmin && 'bg-amber-50/50 dark:bg-amber-950/20'
                          )}
                        >
                          {isAdmin ? (
                            <div className="h-10 w-10 flex-shrink-0 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                              <Headset className="h-5 w-5 text-white" />
                            </div>
                          ) : (
                            <Avatar className="h-10 w-10 flex-shrink-0">
                              <AvatarImage src={otherParticipant.avatar} alt={otherParticipant.name} />
                              <AvatarFallback>{otherParticipant.name.slice(0, 2)}</AvatarFallback>
                            </Avatar>
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm truncate">
                                {isAdmin ? ADMIN_SUPPORT.name : otherParticipant.name}
                              </span>
                              {isAdmin && (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                                  <ShieldCheck className="h-3 w-3 ms-0.5" />
                                  رسمي
                                </Badge>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground truncate">
                              {chat.lastMessage}
                            </div>
                          </div>

                          <div className="flex flex-col items-center gap-1 flex-shrink-0">
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                              {formatTime(chat.lastMessageTime)}
                            </span>
                            <div className="flex items-center gap-1">
                              {chat.unreadCount > 0 && (
                                <span className="bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                  {chat.unreadCount}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setChatToDelete(chat.id);
                                }}
                                className="p-1 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors z-10"
                                title="حذف المحادثة"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </ScrollArea>
          </div>

          {/* ───── Chat Area – Left Side ───── */}
          <div className={cn(
            'flex-1 flex flex-col min-h-0',
            isMobile && mobileView === 'list' && 'hidden'
          )}>
            {selectedChat ? (
              <>
                {/* Chat Header */}
                <div className={cn(
                  "p-4 border-b border-border flex items-center gap-3",
                  isAdminChat(selectedChat) && "bg-amber-50/50 dark:bg-amber-950/20"
                )}>
                  {isMobile && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setMobileView('list')}
                      className="me-2"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  )}
                  {isAdminChat(selectedChat) ? (
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                      <Headset className="h-5 w-5 text-white" />
                    </div>
                  ) : (
                    <Link to={`/seller/${getOtherParticipant(selectedChat).id}`}>
                      <Avatar className="h-10 w-10 ring-2 ring-transparent hover:ring-primary transition-all">
                        <AvatarImage
                          src={getOtherParticipant(selectedChat).avatar}
                          alt={getOtherParticipant(selectedChat).name}
                        />
                        <AvatarFallback>
                          {getOtherParticipant(selectedChat).name.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    </Link>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {isAdminChat(selectedChat) ? (
                        <h3 className="font-semibold">{ADMIN_SUPPORT.name}</h3>
                      ) : (
                        <Link
                          to={`/seller/${getOtherParticipant(selectedChat).id}`}
                          className="font-semibold hover:text-primary transition-colors"
                        >
                          {getOtherParticipant(selectedChat).name}
                        </Link>
                      )}
                      {isAdminChat(selectedChat) && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                          <ShieldCheck className="h-3 w-3 ms-0.5" />
                          رسمي
                        </Badge>
                      )}
                    </div>
                    {selectedChat.productId ? (
                      <Link
                        to={`/product/${selectedChat.productId}`}
                        className="text-sm text-primary hover:underline"
                      >
                        {selectedChat.productTitle}
                      </Link>
                    ) : (
                      <span className="text-sm text-muted-foreground">{selectedChat.productTitle}</span>
                    )}
                  </div>
                  {selectedChat.productImage && (
                    <img
                      src={selectedChat.productImage}
                      alt={selectedChat.productTitle}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  )}
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {selectedChat.messages.map((message) => {
                      const isMe = message.senderId === currentUser?.id || message.senderId === 'user1';
                      return (
                        <div
                          key={message.id}
                          className={cn(
                            'flex',
                            isMe ? 'justify-end' : 'justify-start'
                          )}
                        >
                          <div
                            className={cn(
                              'max-w-[70%] rounded-2xl px-4 py-2',
                              isMe
                                ? 'bg-primary text-primary-foreground rounded-bl-none'
                                : 'bg-muted rounded-br-none'
                            )}
                          >
                            <p className="text-sm">{message.text}</p>
                            <div className={cn(
                              'flex items-center gap-1 mt-1',
                              isMe ? 'text-primary-foreground/70' : 'text-muted-foreground',
                              isMe ? 'justify-end' : 'justify-start'
                            )}>
                              <span className="text-xs">{formatTime(message.timestamp)}</span>
                              <ReadReceipt message={message} isMe={isMe} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>

                {/* Safety Banner – above input */}
                <ChatSafetyBanner />

                {/* Message Input */}
                <div className="p-4 border-t border-border">
                  <div className="flex gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="اكتب رسالتك..."
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1"
                    />
                    <Button onClick={handleSendMessage} size="icon">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <p>اختر محادثة للبدء</p>
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={!!chatToDelete} onOpenChange={() => setChatToDelete(null)}>
          <AlertDialogContent dir="rtl">
            <AlertDialogHeader>
              <AlertDialogTitle>حذف المحادثة</AlertDialogTitle>
              <AlertDialogDescription>
                هل أنت متأكد من حذف هذه المحادثة؟ لا يمكن التراجع عن هذا الإجراء.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-row-reverse gap-2">
              <AlertDialogCancel>إلغاء</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => chatToDelete && handleDeleteChat(chatToDelete)}
                className="bg-red-500 hover:bg-red-600"
              >
                حذف
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};

export default Inbox;
