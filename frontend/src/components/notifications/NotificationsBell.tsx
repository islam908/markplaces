import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Heart, Share2, Eye, Trash2, X, ShieldCheck, ShieldAlert, Package, MessageSquareReply, ExternalLink, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNotifications, type Notification } from '@/contexts/NotificationsContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { getNotificationLink, isAdminNotification } from '@/lib/notificationUtils';

const notificationTypeIcon = (type: string, isBroadcast?: boolean) => {
  switch (type) {
    case 'product_like':
      return <Heart className="h-4 w-4 text-red-500 shrink-0 fill-red-500" />;
    case 'product_share':
      return <Share2 className="h-4 w-4 text-blue-500 shrink-0" />;
    case 'product_view_milestone':
      return <Eye className="h-4 w-4 text-green-500 shrink-0" />;
    case 'product_bumped':
      return <RefreshCw className="h-4 w-4 text-cyan-500 shrink-0" />;
    case 'admin_message':
      return <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0" />;
    case 'security_warning':
      return <ShieldAlert className="h-4 w-4 text-orange-600 shrink-0" />;
    case 'new_product':
      return <Package className="h-4 w-4 text-purple-500 shrink-0" />;
    case 'complaint_reply':
      return <MessageSquareReply className="h-4 w-4 text-teal-500 shrink-0" />;
    default:
      // Broadcast/general from admin
      if (isBroadcast) return <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0" />;
      return <Bell className="h-4 w-4 text-muted-foreground shrink-0" />;
  }
};

const formatRelativeDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'الآن';
  if (diffMins < 60) return `منذ ${diffMins} د`;
  if (diffHours < 24) return `منذ ${diffHours} س`;
  if (diffDays === 1) return 'أمس';
  if (diffDays < 7) return `منذ ${diffDays} أيام`;
  return date.toLocaleDateString('ar-DZ');
};

const NotificationsBell = () => {
  const { currentUser } = useAuth();
  const {
    getUserNotifications,
    getUnreadCount,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  if (!currentUser) return null;

  const notifications = getUserNotifications(currentUser.id);
  const unreadCount = getUnreadCount(currentUser.id);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    // Mark all as read when opening
    if (open && unreadCount > 0) {
      markAllAsRead(currentUser.id);
    }
  };

  const handleNavigate = (notification: Notification) => {
    const link = getNotificationLink(notification);
    if (link) {
      setIsOpen(false);
      navigate(link);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center animate-in zoom-in-50">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm">التنبيهات</h3>
            {notifications.length > 0 && (
              <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                {notifications.length}
              </span>
            )}
          </div>
          {notifications.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-destructive"
              onClick={() => deleteAllNotifications()}
            >
              <Trash2 className="h-3.5 w-3.5" />
              حذف الكل
            </Button>
          )}
        </div>

        {/* Notifications list */}
        <ScrollArea className="max-h-[400px]">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium">لا توجد تنبيهات</p>
              <p className="text-xs mt-1 opacity-70">ستظهر هنا عند وجود إشعارات جديدة</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "group relative flex items-start gap-2 p-3 hover:bg-muted/50 transition-colors",
                    getNotificationLink(notification) ? "cursor-pointer" : "cursor-default",
                    isAdminNotification(notification) && "bg-amber-50/50 dark:bg-amber-950/10 border-s-2 border-s-amber-400"
                  )}
                  onClick={() => handleNavigate(notification)}
                >
                  <div className="mt-0.5">{notificationTypeIcon(notification.type, notification.isBroadcast)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {isAdminNotification(notification) && (
                        <span className="text-[9px] bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded-full font-semibold shrink-0">
                          الإدارة
                        </span>
                      )}
                      <p className="text-sm font-medium truncate">
                        {notification.title}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[10px] text-muted-foreground/60">
                        {formatRelativeDate(notification.sentAt)}
                      </p>
                      {getNotificationLink(notification) && (
                        <span className="text-[10px] text-primary/60 flex items-center gap-0.5">
                          <ExternalLink className="h-2.5 w-2.5" />
                          عرض
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notification.id);
                    }}
                    title="حذف"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t p-2">
            <Button
              variant="ghost"
              className="w-full text-xs h-8 text-muted-foreground hover:text-foreground"
              onClick={() => {
                setIsOpen(false);
                navigate('/notifications');
              }}
            >
              عرض جميع التنبيهات
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default NotificationsBell;
