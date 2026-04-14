import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { NotificationListSkeleton } from '@/components/Skeletons';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNotifications, type Notification } from '@/contexts/NotificationsContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { getNotificationLink, isAdminNotification, notificationTypeLabels } from '@/lib/notificationUtils';
import {
  Bell,
  Heart,
  Share2,
  Eye,
  Trash2,
  X,
  ArrowLeft,
  ShieldCheck,
  Package,
  MessageSquareReply,
  ExternalLink,
  UserPlus,
  RefreshCw,
} from 'lucide-react';

const typeLabels: Record<string, string> = notificationTypeLabels;

const typeIcon = (type: string, isBroadcast?: boolean) => {
  switch (type) {
    case 'product_like':
      return <Heart className="h-5 w-5 text-red-500 fill-red-500" />;
    case 'product_share':
      return <Share2 className="h-5 w-5 text-blue-500" />;
    case 'product_view_milestone':
      return <Eye className="h-5 w-5 text-green-500" />;
    case 'product_bumped':
      return <RefreshCw className="h-5 w-5 text-cyan-500" />;
    case 'admin_message':
      return <ShieldCheck className="h-5 w-5 text-amber-500" />;
    case 'new_product':
      return <Package className="h-5 w-5 text-purple-500" />;
    case 'new_user':
      return <UserPlus className="h-5 w-5 text-indigo-500" />;
    case 'new_complaint':
      return <MessageSquareReply className="h-5 w-5 text-orange-500" />;
    case 'complaint_reply':
      return <MessageSquareReply className="h-5 w-5 text-teal-500" />;
    default:
      if (isBroadcast) return <ShieldCheck className="h-5 w-5 text-amber-500" />;
      return <Bell className="h-5 w-5 text-muted-foreground" />;
  }
};

const typeBg = (type: string, isBroadcast?: boolean) => {
  switch (type) {
    case 'product_like':
      return 'bg-red-50 dark:bg-red-950/20';
    case 'product_share':
      return 'bg-blue-50 dark:bg-blue-950/20';
    case 'product_view_milestone':
      return 'bg-green-50 dark:bg-green-950/20';
    case 'product_bumped':
      return 'bg-cyan-50 dark:bg-cyan-950/20';
    case 'admin_message':
      return 'bg-amber-50 dark:bg-amber-950/20';
    case 'new_product':
      return 'bg-purple-50 dark:bg-purple-950/20';
    case 'new_user':
      return 'bg-indigo-50 dark:bg-indigo-950/20';
    case 'new_complaint':
      return 'bg-orange-50 dark:bg-orange-950/20';
    case 'complaint_reply':
      return 'bg-teal-50 dark:bg-teal-950/20';
    default:
      if (isBroadcast) return 'bg-amber-50 dark:bg-amber-950/20';
      return 'bg-muted/30';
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
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
  if (diffHours < 24) return `منذ ${diffHours} ساعة`;
  if (diffDays === 1) return 'أمس';
  if (diffDays < 7) return `منذ ${diffDays} أيام`;
  if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسابيع`;
  return date.toLocaleDateString('ar-DZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const Notifications = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const {
    loading,
    getUserNotifications,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  } = useNotifications();
  const [tab, setTab] = useState('all');

  // Mark all as read when page opens
  useEffect(() => {
    if (currentUser) {
      markAllAsRead(currentUser.id);
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">يجب تسجيل الدخول أولاً</h1>
          <Button onClick={() => navigate('/login')}>تسجيل الدخول</Button>
        </div>
      </Layout>
    );
  }

  const allNotifications = getUserNotifications(currentUser.id);

  // Filter by tab
  const filteredNotifications = tab === 'all'
    ? allNotifications
    : tab === 'admin'
      ? allNotifications.filter(n => isAdminNotification(n))
      : allNotifications.filter(n => n.type === tab);

  // Group by date
  const grouped = filteredNotifications.reduce<Record<string, Notification[]>>((acc, n) => {
    const date = new Date(n.sentAt);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    let key: string;
    if (diffDays === 0) key = 'اليوم';
    else if (diffDays === 1) key = 'أمس';
    else if (diffDays < 7) key = 'هذا الأسبوع';
    else if (diffDays < 30) key = 'هذا الشهر';
    else key = 'أقدم';

    if (!acc[key]) acc[key] = [];
    acc[key].push(n);
    return acc;
  }, {});

  const handleNotificationClick = (notification: Notification) => {
    const link = getNotificationLink(notification);
    if (link && link !== '/notifications') {
      navigate(link);
    }
  };

  return (
    <Layout>
      <div className="container max-w-3xl py-8" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold">التنبيهات</h1>
          </div>

          {/* Actions */}
          {allNotifications.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
              onClick={() => deleteAllNotifications()}
            >
              <Trash2 className="h-3.5 w-3.5" />
              حذف الكل
            </Button>
          )}
        </div>

        {/* Filter tabs */}
        <Tabs value={tab} onValueChange={setTab} className="mb-6">
          <TabsList className="flex flex-wrap gap-1 h-auto p-1 mr-auto">
            <TabsTrigger value="all" className="text-xs px-3">
              الكل
              <span className="mr-1 text-[10px] bg-muted px-1.5 py-0.5 rounded-full">
                {allNotifications.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="admin" className="text-xs px-3 gap-1">
              <ShieldCheck className="h-3 w-3" />
              الإدارة
            </TabsTrigger>
            <TabsTrigger value="product_like" className="text-xs px-3 gap-1">
              <Heart className="h-3 w-3" />
              إعجابات
            </TabsTrigger>
            <TabsTrigger value="product_share" className="text-xs px-3 gap-1">
              <Share2 className="h-3 w-3" />
              مشاركات
            </TabsTrigger>
            <TabsTrigger value="product_view_milestone" className="text-xs px-3 gap-1">
              <Eye className="h-3 w-3" />
              مشاهدات
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Content */}
        {loading ? (
          <NotificationListSkeleton />
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-16 bg-muted/20 rounded-2xl">
            <Bell className="h-14 w-14 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-1">
              لا توجد تنبيهات
            </h3>
            <p className="text-sm text-muted-foreground/60">
              ستظهر هنا عند وجود إشعارات جديدة
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([dateLabel, items]) => (
              <div key={dateLabel}>
                <h3 className="text-xs font-semibold text-muted-foreground mb-3 px-1">
                  {dateLabel}
                </h3>
                <div className="space-y-2">
                  {items.map((notification) => (
                    <div
                      key={notification.id}
                      className={cn(
                        "group relative flex items-start gap-3 p-4 rounded-xl border border-border transition-all hover:shadow-sm hover:bg-muted/50",
                        getNotificationLink(notification) && getNotificationLink(notification) !== '/notifications' ? "cursor-pointer" : "cursor-default",
                        isAdminNotification(notification) && "border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/10"
                      )}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      {/* Type icon */}
                      <div className={cn("p-2 rounded-lg shrink-0", typeBg(notification.type, notification.isBroadcast))}>
                        {typeIcon(notification.type, notification.isBroadcast)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {isAdminNotification(notification) && (
                              <span className="text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-semibold shrink-0">
                                رسالة من الإدارة
                              </span>
                            )}
                            <p className="text-sm font-semibold truncate">
                              {notification.title}
                            </p>
                          </div>
                          <span className="text-[11px] text-muted-foreground/60 whitespace-nowrap shrink-0">
                            {formatRelativeDate(notification.sentAt)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={cn(
                            "text-[10px] px-2 py-0.5 rounded-full font-medium",
                            typeBg(notification.type, notification.isBroadcast)
                          )}>
                            {typeLabels[notification.type] || 'عام'}
                          </span>
                          {notification.sentBy && notification.sentBy !== 'النظام' && !isAdminNotification(notification) && (
                            <span className="text-[10px] text-muted-foreground/50">
                              من {notification.sentBy}
                            </span>
                          )}
                          {getNotificationLink(notification) && getNotificationLink(notification) !== '/notifications' && (
                            <span className="text-[10px] text-primary/70 flex items-center gap-0.5 ms-auto">
                              <ExternalLink className="h-3 w-3" />
                              اضغط للعرض
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification.id);
                        }}
                        title="حذف"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Notifications;
