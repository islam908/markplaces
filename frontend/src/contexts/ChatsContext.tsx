import React, { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import {
  fetchChatsApi,
  startChatApi,
  fetchMessagesApi,
  sendMessageApi,
  deleteChatApi,
  fetchUnreadCountApi,
  type ApiChat,
  type ApiMessage,
} from '@/services/chatsService';
import { useAuth } from '@/contexts/AuthContext';

// Admin support sender info (kept for UI detection)
export const ADMIN_SUPPORT = {
  id: 'admin_support',
  name: 'الدعم الفني - Marktplace',
  avatar: '',
};

// ─── Re-export chat types compatible with existing UI ────────

export interface Message {
  id: string;
  senderId: string;
  senderName?: string;
  senderUsername?: string;
  senderAvatar?: string | null;
  text: string;
  timestamp: string;
  isRead?: boolean;
  readAt?: string | null;
}

export interface Chat {
  id: string;
  participants: {
    id: string;
    name: string;
    username?: string;
    avatar: string;
    isAdmin?: boolean;
  }[];
  productId: string;
  productTitle: string;
  productImage: string;
  messages: Message[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isSystemMessage?: boolean;
  isClosed?: boolean;
  isAdminChat?: boolean;
}

// ─── Map helpers ────────────────────────────────────────────

function mapApiChat(c: ApiChat): Chat {
  return {
    id: c.id,
    participants: c.participants.map((p) => ({
      id: p.id,
      name: p.name,
      username: p.username,
      avatar: p.avatar ?? '',
      isAdmin: (p as any).isAdmin,
    })),
    productId: c.productId,
    productTitle: c.productTitle,
    productImage: c.productImage ?? '',
    messages: [],
    lastMessage: c.lastMessage ?? '',
    lastMessageTime: c.lastMessageTime ?? '',
    unreadCount: c.unreadCount ?? 0,
    isClosed: c.isClosed,
    isAdminChat: c.isAdminChat,
  };
}

function mapApiMessage(m: ApiMessage): Message {
  return {
    id: m.id,
    senderId: m.senderId,
    senderName: m.senderName,
    senderUsername: m.senderUsername,
    senderAvatar: m.senderAvatar,
    text: m.text,
    timestamp: m.timestamp,
    isRead: m.isRead,
    readAt: m.readAt,
  };
}

// ─── Context ────────────────────────────────────────────────

interface ChatsContextType {
  chats: Chat[];
  loading: boolean;
  /** Reload chat list from API */
  loadChats: () => Promise<void>;
  /** Load messages for a specific chat (updates that chat's messages array) */
  loadMessages: (chatId: string) => Promise<Message[]>;
  /** Send a message via API, returns the new message */
  addMessage: (chatId: string, message: Message) => void;
  /** Start or get existing chat; returns chat id */
  startChat: (productId: string, sellerId: string, message: string) => Promise<Chat>;
  deleteChat: (chatId: string) => void;
  getChatsForUser: (userId: string) => Chat[];
  getAllChats: () => Chat[];
  /** Kept for admin support compat — now adds a local-only chat */
  addSupportMessage: (targetUserId: string, complaintId: string, message: string) => void;
}

const ChatsContext = createContext<ChatsContextType | undefined>(undefined);

export const ChatsProvider = ({ children }: { children: ReactNode }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const loadChats = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const raw = await fetchChatsApi();
      setChats(raw.map(mapApiChat));
    } catch (err) {
      console.error('Failed to load chats', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Load chats when authenticated
  useEffect(() => {
    loadChats();
  }, [loadChats]);

  const loadMessages = useCallback(async (chatId: string): Promise<Message[]> => {
    try {
      const res = await fetchMessagesApi(chatId, 1, 100);
      const msgs = res.data.map(mapApiMessage);
      // Update the chat's messages in state
      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, messages: msgs, unreadCount: 0 } : c)),
      );
      return msgs;
    } catch (err) {
      console.error('Failed to load messages', err);
      return [];
    }
  }, []);

  const addMessage = useCallback(
    (chatId: string, message: Message) => {
      // Optimistic update + API call
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [...chat.messages, message],
                lastMessage: message.text,
                lastMessageTime: message.timestamp,
              }
            : chat,
        ),
      );
      // Fire API call (ignore errors — message already shown locally)
      sendMessageApi(chatId, message.text).catch(() => {});
    },
    [],
  );

  const startChat = useCallback(
    async (productId: string, sellerId: string, message: string): Promise<Chat> => {
      const raw = await startChatApi({ product_id: productId, seller_id: sellerId, message });
      const chat = mapApiChat(raw);
      chat.messages = [{ id: `init-${Date.now()}`, senderId: '', text: message, timestamp: new Date().toISOString() }];
      setChats((prev) => {
        const exists = prev.find((c) => c.id === chat.id);
        if (exists) return prev;
        return [chat, ...prev];
      });
      return chat;
    },
    [],
  );

  const deleteChat = useCallback((chatId: string) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    deleteChatApi(chatId).catch(() => {});
  }, []);

  const getChatsForUser = (userId: string) => {
    return chats.filter((chat) => chat.participants.some((p) => p.id === userId));
  };

  const getAllChats = () => chats;

  const addSupportMessage = (targetUserId: string, complaintId: string, message: string) => {
    const nowIso = new Date().toISOString();
    const nowId = Date.now();

    const newChat: Chat = {
      id: `support_chat_${nowId}`,
      participants: [
        ADMIN_SUPPORT,
        { id: targetUserId, name: '', avatar: '' },
      ],
      productId: '',
      productTitle: `رد على الشكوى رقم ${complaintId}`,
      productImage: '',
      messages: [
        { id: `support_msg_${nowId}`, senderId: ADMIN_SUPPORT.id, text: message, timestamp: nowIso },
      ],
      lastMessage: message,
      lastMessageTime: nowIso,
      unreadCount: 1,
      isSystemMessage: true,
    };

    setChats((prev) => [newChat, ...prev]);
  };

  return (
    <ChatsContext.Provider
      value={{
        chats,
        loading,
        loadChats,
        loadMessages,
        addMessage,
        startChat,
        deleteChat,
        getChatsForUser,
        getAllChats,
        addSupportMessage,
      }}
    >
      {children}
    </ChatsContext.Provider>
  );
};

export const useChats = () => {
  const context = useContext(ChatsContext);
  if (!context) {
    throw new Error('useChats must be used within a ChatsProvider');
  }
  return context;
};
