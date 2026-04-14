export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface Chat {
  id: string;
  participants: {
    id: string;
    name: string;
    avatar: string;
  }[];
  productId: string;
  productTitle: string;
  productImage: string;
  messages: Message[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isSystemMessage?: boolean; // Flag to identify support/admin chats
}

export const mockChats: Chat[] = [
  {
    id: 'chat1',
    participants: [
      {
        id: 'user1',
        name: 'أحمد المالكي',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      },
      {
        id: 'user2',
        name: 'سارة الحربي',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
      },
    ],
    productId: 'prod1',
    productTitle: 'كنبة جلد طبيعي فاخرة',
    productImage: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
    messages: [
      {
        id: 'msg1',
        senderId: 'user2',
        text: 'السلام عليكم، هل الكنبة لا زالت متوفرة؟',
        timestamp: '2024-12-10T10:30:00',
      },
      {
        id: 'msg2',
        senderId: 'user1',
        text: 'وعليكم السلام، نعم متوفرة والحمد لله',
        timestamp: '2024-12-10T10:32:00',
      },
      {
        id: 'msg3',
        senderId: 'user2',
        text: 'ممتاز، هل يمكن التفاوض على السعر؟',
        timestamp: '2024-12-10T10:35:00',
      },
      {
        id: 'msg4',
        senderId: 'user1',
        text: 'السعر قابل للتفاوض البسيط، تفضل بالعرض',
        timestamp: '2024-12-10T10:40:00',
      },
    ],
    lastMessage: 'السعر قابل للتفاوض البسيط، تفضل بالعرض',
    lastMessageTime: '2024-12-10T10:40:00',
    unreadCount: 2,
  },
  {
    id: 'chat2',
    participants: [
      {
        id: 'user1',
        name: 'أحمد المالكي',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      },
      {
        id: 'user3',
        name: 'محمد السعيد',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      },
    ],
    productId: 'prod2',
    productTitle: 'طاولة طعام خشب زان',
    productImage: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800',
    messages: [
      {
        id: 'msg5',
        senderId: 'user3',
        text: 'مرحباً، هل التوصيل متاح للدمام؟',
        timestamp: '2024-12-09T15:00:00',
      },
      {
        id: 'msg6',
        senderId: 'user1',
        text: 'أهلاً، للأسف التوصيل داخل الرياض فقط',
        timestamp: '2024-12-09T15:15:00',
      },
      {
        id: 'msg7',
        senderId: 'user3',
        text: 'طيب شكراً لك',
        timestamp: '2024-12-09T15:20:00',
      },
    ],
    lastMessage: 'طيب شكراً لك',
    lastMessageTime: '2024-12-09T15:20:00',
    unreadCount: 0,
  },
  {
    id: 'chat3',
    participants: [
      {
        id: 'user1',
        name: 'أحمد المالكي',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      },
      {
        id: 'user4',
        name: 'نورة القحطاني',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      },
    ],
    productId: 'prod3',
    productTitle: 'كرسي مكتب جلد أسود',
    productImage: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800',
    messages: [
      {
        id: 'msg8',
        senderId: 'user4',
        text: 'السلام عليكم، هل الكرسي مريح للعمل لساعات طويلة؟',
        timestamp: '2024-12-11T09:00:00',
      },
      {
        id: 'msg9',
        senderId: 'user1',
        text: 'وعليكم السلام، نعم جداً مريح ومسند الظهر قابل للتعديل',
        timestamp: '2024-12-11T09:10:00',
      },
    ],
    lastMessage: 'وعليكم السلام، نعم جداً مريح ومسند الظهر قابل للتعديل',
    lastMessageTime: '2024-12-11T09:10:00',
    unreadCount: 1,
  },
];

export const getTotalUnreadCount = () => 
  mockChats.reduce((sum, chat) => sum + chat.unreadCount, 0);
