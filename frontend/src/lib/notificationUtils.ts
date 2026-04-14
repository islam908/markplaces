import type { Notification } from '@/contexts/NotificationsContext';

/**
 * Returns the navigation URL for a notification based on its type and relatedId.
 * Returns null if no navigation is applicable.
 */
export function getNotificationLink(notification: Notification): string | null {
  switch (notification.type) {
    // Product-related: navigate to product page
    case 'product_like':
    case 'product_share':
    case 'product_view_milestone':
    case 'new_product':
    case 'product_bumped':
      return notification.relatedId ? `/product/${notification.relatedId}` : null;

    // New user registration (admin): navigate to seller/user profile
    case 'new_user':
      return notification.relatedId ? `/seller/${notification.relatedId}` : null;

    // New complaint (admin): navigate to admin complaints
    case 'new_complaint':
      return '/admin?tab=complaints';

    // Complaint reply (user): navigate to support page
    case 'complaint_reply':
      return '/support';

    // Admin message: navigate to inbox
    case 'admin_message':
      return '/inbox';

    default:
      return null;
  }
}

/**
 * Returns true if the notification is from an admin (admin_message type or broadcast from admin).
 */
export function isAdminNotification(notification: Notification): boolean {
  return notification.type === 'admin_message' || notification.type === 'security_warning' || (notification.isBroadcast === true && notification.type === 'general');
}

/**
 * Returns the label for each notification type in Arabic.
 */
export const notificationTypeLabels: Record<string, string> = {
  general: 'عام',
  admin_message: 'رسالة الإدارة',
  security_warning: 'تنبيه أمان',
  product_like: 'إعجاب',
  product_share: 'مشاركة',
  product_view_milestone: 'مشاهدات',
  product_bumped: 'تحديث إعلان',
  new_product: 'إعلان جديد',
  new_user: 'مستخدم جديد',
  new_complaint: 'شكوى جديدة',
  complaint_reply: 'رد على شكوى',
};
