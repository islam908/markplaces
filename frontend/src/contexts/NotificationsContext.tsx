import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchNotificationsApi,
  markNotificationReadApi,
  markAllNotificationsReadApi,
  fetchNotificationUnreadCountApi,
  sendNotificationApi,
  sendAdminMessageApi,
  deleteNotificationApi,
  deleteAllNotificationsApi,
  deleteReadNotificationsApi,
  type ApiNotification,
} from '@/services/adminService';

export interface Notification {
  id: string;
  userId: string; // 'all' for broadcast to everyone
  type: string; // 'general' | 'product_like' | 'product_share' | 'product_view_milestone'
  relatedId: string | null; // e.g. product ID
  title: string;
  message: string;
  sentAt: string;
  sentBy: string;
  isRead: boolean;
  isBroadcast?: boolean;
}

function mapApiNotification(n: ApiNotification): Notification {
  return {
    id: n.id,
    userId: n.userId,
    type: n.type ?? 'general',
    relatedId: n.relatedId ?? null,
    title: n.title,
    message: n.message,
    sentAt: n.sentAt,
    sentBy: n.sentBy,
    isRead: n.isRead,
    isBroadcast: n.isBroadcast,
  };
}

interface NotificationsContextType {
  notifications: Notification[];
  loading: boolean;
  loadNotifications: () => Promise<void>;
  sendNotification: (data: {
    userId: string;
    title: string;
    message: string;
  }) => Promise<void>;
  getUserNotifications: (userId: string) => Notification[];
  getUnreadCount: (userId: string) => number;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: (userId: string) => void;
  deleteNotification: (notificationId: string) => Promise<void>;
  deleteAllNotifications: () => Promise<void>;
  deleteReadNotifications: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

export const NotificationsProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const res = await fetchNotificationsApi({ per_page: 100 });
      setNotifications(res.data.map(mapApiNotification));
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  // Load on mount + poll every 30 seconds for new notifications
  useEffect(() => {
    if (currentUser) {
      loadNotifications();
      pollingRef.current = setInterval(() => {
        loadNotifications();
      }, 30_000);
    }
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [currentUser, loadNotifications]);

  const sendNotification = async (data: {
    userId: string;
    title: string;
    message: string;
  }) => {
    const isBroadcast = data.userId === 'all';

    if (isBroadcast) {
      // Broadcast: send notification to all users
      const result = await sendNotificationApi({
        is_broadcast: true,
        title: data.title,
        message: data.message,
      });
      setNotifications(prev => [mapApiNotification(result), ...prev]);
    } else {
      // Specific user: send via chat + brief notification
      await sendAdminMessageApi({
        user_id: data.userId,
        title: data.title,
        message: data.message,
      });
    }
  };

  const getUserNotifications = (userId: string): Notification[] => {
    return notifications
      .filter(n => n.userId === 'all' || n.isBroadcast || n.userId === userId)
      .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
  };

  const getUnreadCount = (userId: string): number => {
    return notifications.filter(
      n => (n.userId === 'all' || n.isBroadcast || n.userId === userId) && !n.isRead
    ).length;
  };

  const markAsRead = async (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
    );
    try {
      await markNotificationReadApi(notificationId);
    } catch {
      // revert if needed
    }
  };

  const markAllAsRead = async (_userId: string) => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try {
      await markAllNotificationsReadApi();
    } catch {
      // revert if needed
    }
  };

  const deleteNotification = async (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    try {
      await deleteNotificationApi(notificationId);
    } catch {
      // reload on error
      loadNotifications();
    }
  };

  const deleteAllNotifications = async () => {
    setNotifications([]);
    try {
      await deleteAllNotificationsApi();
    } catch {
      loadNotifications();
    }
  };

  const deleteReadNotifications = async () => {
    setNotifications(prev => prev.filter(n => !n.isRead));
    try {
      await deleteReadNotificationsApi();
    } catch {
      loadNotifications();
    }
  };

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        loading,
        loadNotifications,
        sendNotification,
        getUserNotifications,
        getUnreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        deleteAllNotifications,
        deleteReadNotifications,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
};
