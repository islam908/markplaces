export interface User {
  id: string;
  username: string;         // Display name (mapped from API `name`)
  email: string;
  avatar: string;
  joinDate: string;
  isBanned: boolean;
  isAdmin?: boolean;
  // ─── Fields from API (optional for backward compat) ───
  name?: string;            // Full name from API
  handle?: string;          // Actual unique username handle from API
  phone?: string;
  roles?: string[];
}

export interface ProductDimensions {
  length?: number;
  width?: number;
  height?: number;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  category: string;
  images: string[];
  description: string;
  location: string;
  sellerId: string;
  publishedDate: string;
  isFeatured?: boolean;
  dimensions?: ProductDimensions;
  videoUrl?: string;
  lastBumpDate?: string;
  expiresAt?: string;
  viewCount?: number;
  isSold?: boolean;
  shareCount?: number;
  district?: string;
  contactPhone?: string;
  // ─── Extra fields from API ───
  likesCount?: number;
  isLiked?: boolean;
  categoryName?: string;
  categoryId?: number;
  cityId?: number;
  cityName?: string;
  seller?: {
    id: string;
    username: string;
    name: string;
    avatar: string | null;
    joinDate?: string;
  };
}

export const categories = [
  { id: 'electronics', name: 'إلكترونيات', icon: 'smartphone' },
  { id: 'vehicles', name: 'سيارات ومركبات', icon: 'car' },
  { id: 'real-estate', name: 'عقارات', icon: 'home' },
  { id: 'fashion', name: 'ملابس وأزياء', icon: 'shirt' },
  { id: 'furniture', name: 'أثاث ومنزل', icon: 'sofa' },
  { id: 'appliances', name: 'أجهزة منزلية', icon: 'refrigerator' },
  { id: 'services', name: 'خدمات', icon: 'wrench' },
  { id: 'jobs', name: 'وظائف', icon: 'briefcase' },
  { id: 'sports', name: 'رياضة وترفيه', icon: 'dumbbell' },
  { id: 'books', name: 'كتب وتعليم', icon: 'book-open' },
  { id: 'animals', name: 'حيوانات', icon: 'cat' },
  { id: 'other', name: 'أخرى', icon: 'package' },
];

export const users: User[] = [
  {
    id: 'user1',
    username: 'أحمد المالكي',
    email: 'ahmed@example.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    joinDate: '2024-01-15',
    isBanned: false,
  },
  {
    id: 'user2',
    username: 'سارة الحربي',
    email: 'sara@example.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
    joinDate: '2024-02-20',
    isBanned: false,
  },
  {
    id: 'user3',
    username: 'محمد السعيد',
    email: 'mohammed@example.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    joinDate: '2024-03-10',
    isBanned: false,
  },
  {
    id: 'user4',
    username: 'نورة القحطاني',
    email: 'noura@example.com',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    joinDate: '2024-04-05',
    isBanned: true,
  },
  {
    id: 'admin1',
    username: 'مدير النظام',
    email: 'admin@marktplace.dz',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face',
    joinDate: '2024-01-01',
    isBanned: false,
    isAdmin: true,
  },
];

export const products: Product[] = [
  // أحمد المالكي products (4+ items)
  {
    id: 'prod1',
    title: 'كنبة جلد طبيعي فاخرة',
    price: 3500,
    category: 'sofas',
    images: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
      'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800',
    ],
    description: 'كنبة جلد طبيعي إيطالي، ثلاث مقاعد، لون بني غامق. استخدام خفيف لمدة سنة واحدة فقط. مناسبة لغرف المعيشة الفاخرة.',
    location: 'الرياض - حي النخيل',
    sellerId: 'user1',
    publishedDate: '2024-12-01',
    isFeatured: true,
    dimensions: { length: 220, width: 95, height: 85 },
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    lastBumpDate: '2024-12-01',
    viewCount: 245,
    shareCount: 32,
    district: 'حي النخيل',
  },
  {
    id: 'prod2',
    title: 'طاولة طعام خشب زان',
    price: 2800,
    category: 'tables',
    images: [
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800',
      'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800',
    ],
    description: 'طاولة طعام فاخرة من خشب الزان الطبيعي، تتسع لـ 8 أشخاص. تصميم كلاسيكي أنيق.',
    location: 'الرياض - حي الملقا',
    sellerId: 'user1',
    publishedDate: '2024-11-25',
    lastBumpDate: '2024-11-25',
    viewCount: 120,
    shareCount: 18,
    district: 'حي الملقا',
  },
  {
    id: 'prod3',
    title: 'كرسي مكتب جلد أسود',
    price: 850,
    category: 'chairs',
    images: [
      'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800',
    ],
    description: 'كرسي مكتب مريح مع مسند للرأس والذراعين. قابل للتعديل. مثالي للعمل من المنزل.',
    location: 'الرياض - حي العليا',
    sellerId: 'user1',
    publishedDate: '2024-12-05',
    lastBumpDate: '2026-02-03',
    viewCount: 89,
    shareCount: 7,
    district: 'حي العليا',
  },
  {
    id: 'prod4',
    title: 'خزانة ملابس خشبية كبيرة',
    price: 1900,
    category: 'cupboards',
    images: [
      'https://images.unsplash.com/photo-1558997519-83ea9252edf8?w=800',
    ],
    description: 'خزانة ملابس واسعة بأربعة أبواب ودرجين. خشب MDF عالي الجودة. اللون أبيض.',
    location: 'الرياض - حي الياسمين',
    sellerId: 'user1',
    publishedDate: '2024-11-20',
    lastBumpDate: '2024-11-20',
    viewCount: 56,
    shareCount: 12,
  },
  // سارة الحربي products
  {
    id: 'prod5',
    title: 'سرير نوم كينج مع مرتبة',
    price: 4200,
    category: 'beds',
    images: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800',
    ],
    description: 'سرير نوم حجم كينج مع مرتبة طبية. تصميم عصري أنيق. يشمل طاولتين جانبيتين.',
    location: 'جدة - حي الروضة',
    sellerId: 'user2',
    publishedDate: '2024-12-08',
    isFeatured: true,
    dimensions: { length: 200, width: 180, height: 120 },
    viewCount: 312,
    shareCount: 45,
    district: 'حي الروضة',
  },
  {
    id: 'prod6',
    title: 'مكتب دراسة للأطفال',
    price: 650,
    category: 'desks',
    images: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800',
    ],
    description: 'مكتب دراسة مناسب للأطفال مع كرسي. ألوان زاهية وتصميم آمن.',
    location: 'جدة - حي السلامة',
    sellerId: 'user2',
    publishedDate: '2024-11-30',
    viewCount: 78,
    shareCount: 5,
    district: 'حي السلامة',
  },
  {
    id: 'prod7',
    title: 'كنبة زاوية قماش رمادي',
    price: 2100,
    category: 'sofas',
    images: [
      'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=800',
    ],
    description: 'كنبة زاوية واسعة بلون رمادي فاتح. قماش سهل التنظيف. مثالية للعائلات.',
    location: 'جدة - حي الحمراء',
    sellerId: 'user2',
    publishedDate: '2024-12-10',
    viewCount: 145,
    shareCount: 23,
  },
  // محمد السعيد products
  {
    id: 'prod8',
    title: 'طقم كراسي صالة كلاسيك',
    price: 1800,
    category: 'chairs',
    images: [
      'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800',
    ],
    description: 'طقم مكون من 4 كراسي صالة بتصميم كلاسيكي فاخر. خشب وقماش مخملي.',
    location: 'الدمام - حي الفيصلية',
    sellerId: 'user3',
    publishedDate: '2024-11-28',
    viewCount: 203,
    shareCount: 28,
  },
  {
    id: 'prod9',
    title: 'طاولة قهوة زجاجية',
    price: 550,
    category: 'tables',
    images: [
      'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=800',
    ],
    description: 'طاولة قهوة بسطح زجاجي وقاعدة معدنية ذهبية. تصميم عصري أنيق.',
    location: 'الدمام - حي الشاطئ',
    sellerId: 'user3',
    publishedDate: '2024-12-03',
    viewCount: 67,
    shareCount: 9,
    district: 'حي الشاطئ',
  },
  {
    id: 'prod10',
    title: 'مصباح أرضي ذهبي',
    price: 380,
    category: 'lighting',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800',
    ],
    description: 'مصباح أرضي بقاعدة ذهبية وغطاء قماشي. يعطي إضاءة دافئة ومريحة.',
    location: 'الدمام - حي النزهة',
    sellerId: 'user3',
    publishedDate: '2024-12-06',
    viewCount: 42,
    shareCount: 3,
  },
  {
    id: 'prod11',
    title: 'لوحة فنية تجريدية كبيرة',
    price: 420,
    category: 'decor',
    images: [
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800',
    ],
    description: 'لوحة فنية تجريدية بألوان هادئة. مقاس 120×80 سم. مؤطرة وجاهزة للتعليق.',
    location: 'الدمام - حي الراكة',
    sellerId: 'user3',
    publishedDate: '2024-11-22',
    viewCount: 98,
    shareCount: 14,
  },
  // نورة القحطاني products
  {
    id: 'prod12',
    title: 'خزانة مطبخ ألمنيوم',
    price: 3200,
    category: 'cupboards',
    images: [
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800',
    ],
    description: 'خزانة مطبخ من الألمنيوم مع رخام صناعي. 3 متر طول. تشمل الحوض والخلاط.',
    location: 'مكة - حي العزيزية',
    sellerId: 'user4',
    publishedDate: '2024-11-15',
    viewCount: 189,
    shareCount: 21,
  },
  {
    id: 'prod13',
    title: 'سرير أطفال سريرين',
    price: 1600,
    category: 'beds',
    images: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
    ],
    description: 'سرير أطفال طابقين من الخشب الصلب. يتحمل وزن ثقيل. آمن ومتين.',
    location: 'مكة - حي الشوقية',
    sellerId: 'user4',
    publishedDate: '2024-12-02',
    viewCount: 234,
    shareCount: 19,
  },
  {
    id: 'prod14',
    title: 'مكتب عمل خشبي فاخر',
    price: 1400,
    category: 'desks',
    images: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800',
    ],
    description: 'مكتب عمل من الخشب الطبيعي مع أدراج جانبية. مثالي للمكاتب المنزلية.',
    location: 'مكة - حي النسيم',
    sellerId: 'user4',
    publishedDate: '2024-11-18',
    viewCount: 156,
    shareCount: 11,
  },
  {
    id: 'prod15',
    title: 'ثريا كريستال فاخرة',
    price: 2500,
    category: 'lighting',
    images: [
      'https://images.unsplash.com/photo-1543198126-a8ad8e47fb22?w=800',
    ],
    description: 'ثريا كريستال أصلية بتصميم كلاسيكي فاخر. مناسبة للصالات الكبيرة.',
    location: 'مكة - حي الرصيفة',
    sellerId: 'user4',
    publishedDate: '2024-12-09',
    viewCount: 287,
    shareCount: 38,
  },
  {
    id: 'prod16',
    title: 'كرسي هزاز خشبي',
    price: 750,
    category: 'chairs',
    images: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
    ],
    description: 'كرسي هزاز تقليدي من الخشب الطبيعي. مريح جداً للاسترخاء.',
    location: 'الرياض - حي السويدي',
    sellerId: 'user1',
    publishedDate: '2024-12-11',
    viewCount: 34,
    shareCount: 4,
  },
];

export const complaints = [
  {
    id: 'comp1',
    userId: 'user2',
    productId: 'prod1',
    reason: 'المنتج لا يطابق الوصف',
    status: 'pending',
    date: '2024-12-10',
  },
  {
    id: 'comp2',
    userId: 'user3',
    productId: 'prod5',
    reason: 'تأخر في الرد من البائع',
    status: 'resolved',
    date: '2024-12-05',
  },
];

// Helper functions
export const getProductById = (id: string) => products.find(p => p.id === id);
export const getUserById = (id: string) => users.find(u => u.id === id);
export const getProductsBySeller = (sellerId: string) => products.filter(p => p.sellerId === sellerId);
export const getProductsByCategory = (category: string) => products.filter(p => p.category === category);
export const getFeaturedProducts = () => products.filter(p => p.isFeatured);
export const getCategoryName = (categoryId: string) => categories.find(c => c.id === categoryId)?.name || categoryId;
