import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import AdminLayout from '@/components/admin/AdminLayout';
import { useAuth } from '@/contexts/AuthContext';
import { updateProfileApi, changePasswordApi } from '@/services/authService';
import { useUsers } from '@/contexts/UsersContext';
import { Product } from '@/data/mockData';
import {
  fetchAdminProductsApi,
  adminDeleteProductApi,
  toggleFeatureProductApi,
  fetchBankAccountsApi,
  createBankAccountApi,
  updateBankAccountApi,
  deleteBankAccountApi,
  toggleBankAccountApi,
  fetchDashboardApi,
  sendSecurityWarningApi,
  fetchVisitorStatsApi,
  type ApiBankAccount,
  type DashboardStats,
  type VisitorStats,
} from '@/services/adminService';
import { fetchAdminChatsApi, fetchAdminChatMessagesApi, adminDeleteMessageApi, type ApiChat, type ApiMessage } from '@/services/chatsService';
import { mapApiProduct } from '@/contexts/ProductsContext';
import {
  LayoutDashboard,
  Users,
  Package,
  MessageSquareWarning,
  TrendingUp,
  ShoppingBag,
  UserCheck,
  LogOut,
  Ban,
  Trash2,
  Eye,
  MessageCircle,
  CheckCircle,
  X,
  Image,
  Settings,
  Plus,
  Pencil,
  FileX,
  Megaphone,
  Send,
  Search,
  Sliders,
  Save,
  MessagesSquare,
  ArrowRight,
  CheckCheck,
  Lock,
  AlertTriangle,
  Shield,
  BarChart3,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import ReplyComplaintDialog from '@/components/admin/ReplyComplaintDialog';
import BankAccountDialog from '@/components/admin/BankAccountDialog';
import { useDeletionLogs, getReasonLabel, type DeleteReason } from '@/contexts/DeletionLogsContext';
import { useComplaints, getIssueTypeLabel, Complaint } from '@/contexts/ComplaintsContext';
import { useNotifications } from '@/contexts/NotificationsContext';
import { usePlatformSettings, formatPledgeText } from '@/contexts/PlatformSettingsContext';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type AdminTab = 'dashboard' | 'visitor-stats' | 'users' | 'products' | 'complaints' | 'banks' | 'deletion-logs' | 'messaging' | 'chat-monitor' | 'settings';

const menuItems = [
  { id: 'dashboard' as AdminTab, label: 'لوحة التحكم', icon: LayoutDashboard },
  { id: 'visitor-stats' as AdminTab, label: 'الإحصائيات', icon: BarChart3 },
  { id: 'users' as AdminTab, label: 'المستخدمين', icon: Users },
  { id: 'products' as AdminTab, label: 'الإعلانات', icon: Package },
  { id: 'complaints' as AdminTab, label: 'الشكاوى', icon: MessageSquareWarning },
  { id: 'banks' as AdminTab, label: 'الحسابات البنكية', icon: Settings },
  { id: 'deletion-logs' as AdminTab, label: 'تقارير الحذف', icon: FileX },
  { id: 'messaging' as AdminTab, label: 'المراسلات', icon: Megaphone },
  { id: 'chat-monitor' as AdminTab, label: 'مراقبة المحادثات', icon: MessagesSquare },
  { id: 'settings' as AdminTab, label: 'إعدادات المنصة', icon: Sliders },
];

const Admin = () => {
  const { currentUser, isAuthenticated, logout, updateUser } = useAuth();
  const { users, updateUser: updateUserInContext, banUser, unbanUser } = useUsers();
  const { deletionLogs, getStats } = useDeletionLogs();
  const { complaints, replyToComplaint, updateComplaintStatus, getStats: getComplaintStats } = useComplaints();
  const { sendNotification } = useNotifications();
  const { settings, updateSettings } = usePlatformSettings();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [localProducts, setLocalProducts] = useState<Product[]>([]);
  const [localBanks, setLocalBanks] = useState<ApiBankAccount[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [visitorStats, setVisitorStats] = useState<VisitorStats | null>(null);
  const [visitorDays, setVisitorDays] = useState(30);
  const [isLoadingVisitorStats, setIsLoadingVisitorStats] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState<ApiBankAccount | null>(null);
  const [isBankDialogOpen, setIsBankDialogOpen] = useState(false);
  
  // Chat monitor state
  const [adminChats, setAdminChats] = useState<ApiChat[]>([]);
  const [adminChatSearch, setAdminChatSearch] = useState('');
  const [adminChatMessages, setAdminChatMessages] = useState<ApiMessage[]>([]);
  const [selectedAdminChat, setSelectedAdminChat] = useState<ApiChat | null>(null);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isDeletingMessage, setIsDeletingMessage] = useState<string | null>(null);

  // Security warning state
  const [securityWarningOpen, setSecurityWarningOpen] = useState(false);
  const [securityWarningUserId, setSecurityWarningUserId] = useState('');
  const [securityWarningReason, setSecurityWarningReason] = useState('bad_language');
  const [securityWarningMessage, setSecurityWarningMessage] = useState('');
  const [isSendingWarning, setIsSendingWarning] = useState(false);

  // Messaging state
  const [sendTo, setSendTo] = useState<string>('all');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [messageTitle, setMessageTitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Platform settings state
  const [editPledgeText, setEditPledgeText] = useState<string>(settings.pledgeText);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Admin profile state
  const [adminAvatarFile, setAdminAvatarFile] = useState<File | null>(null);
  const [adminAvatarPreview, setAdminAvatarPreview] = useState<string | null>(null);
  const [editAdminName, setEditAdminName] = useState(currentUser?.name || currentUser?.username || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  // Sync settings local state when context finishes loading from API
  useEffect(() => {
    setEditPledgeText(settings.pledgeText);
  }, [settings.pledgeText]);

  // Load admin data from API
  useEffect(() => {
    if (!currentUser?.isAdmin) return;
    fetchDashboardApi().then(setDashboardStats).catch(() => {});
    fetchAdminProductsApi({ per_page: 50 }).then(res => setLocalProducts(res.data.map(mapApiProduct))).catch(() => {});
    fetchBankAccountsApi().then(setLocalBanks).catch(() => {});
  }, [currentUser?.isAdmin]);

  // Load visitor stats
  useEffect(() => {
    if (activeTab !== 'visitor-stats' || !currentUser?.isAdmin) return;
    setIsLoadingVisitorStats(true);
    fetchVisitorStatsApi(visitorDays)
      .then(setVisitorStats)
      .catch(() => {})
      .finally(() => setIsLoadingVisitorStats(false));
  }, [activeTab, visitorDays, currentUser?.isAdmin]);

  // Load chats for chat-monitor tab
  useEffect(() => {
    if (activeTab !== 'chat-monitor' || !currentUser?.isAdmin) return;
    setIsLoadingChats(true);
    fetchAdminChatsApi({ search: adminChatSearch || undefined })
      .then(res => setAdminChats(res.data))
      .catch(() => {})
      .finally(() => setIsLoadingChats(false));
  }, [activeTab, adminChatSearch, currentUser?.isAdmin]);

  const handleViewChatMessages = async (chat: ApiChat) => {
    setSelectedAdminChat(chat);
    setIsLoadingMessages(true);
    try {
      const res = await fetchAdminChatMessagesApi(chat.id);
      setAdminChatMessages(res.data);
    } catch {
      setAdminChatMessages([]);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    setIsDeletingMessage(messageId);
    try {
      await adminDeleteMessageApi(messageId);
      setAdminChatMessages(prev => prev.filter(m => m.id !== messageId));
      toast({ title: 'تم حذف الرسالة بنجاح' });
    } catch {
      toast({ title: 'فشل حذف الرسالة', variant: 'destructive' });
    } finally {
      setIsDeletingMessage(null);
    }
  };

  const handleSendSecurityWarning = async () => {
    if (!securityWarningUserId) return;
    setIsSendingWarning(true);
    try {
      await sendSecurityWarningApi({
        user_id: securityWarningUserId,
        reason: securityWarningReason,
        message: securityWarningMessage || undefined,
      });
      toast({ title: 'تم إرسال تنبيه الأمان بنجاح' });
      setSecurityWarningOpen(false);
      setSecurityWarningUserId('');
      setSecurityWarningReason('bad_language');
      setSecurityWarningMessage('');
    } catch {
      toast({ title: 'فشل إرسال التنبيه', variant: 'destructive' });
    } finally {
      setIsSendingWarning(false);
    }
  };

  if (!isAuthenticated || !currentUser?.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">غير مصرح بالدخول</h1>
          <p className="text-muted-foreground mb-4">يجب تسجيل الدخول كمدير للوصول لهذه الصفحة</p>
          <Button asChild>
            <Link to="/login">تسجيل الدخول</Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleToggleBan = async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      if (user?.isBanned) {
        await unbanUser(userId);
      } else {
        await banUser(userId);
      }
      toast({
        title: 'تم تحديث حالة المستخدم',
        description: 'تم تغيير حالة الحظر بنجاح',
      });
    } catch {
      toast({ title: 'حدث خطأ', variant: 'destructive' });
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await adminDeleteProductApi(productId);
      setLocalProducts((prev) => prev.filter((p) => p.id !== productId));
      toast({
        title: 'تم حذف الإعلان',
        description: 'تم حذف الإعلان بنجاح',
      });
    } catch {
      toast({ title: 'حدث خطأ أثناء الحذف', variant: 'destructive' });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleResolveComplaint = (complaintId: string) => {
    updateComplaintStatus(complaintId, 'resolved');
    toast({
      title: 'تم تحديث حالة الشكوى',
      description: 'تم تحديث حالة الشكوى إلى "تم الحل"',
    });
  };

  const handleReplyToComplaint = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setIsReplyDialogOpen(true);
  };

  const handleSendReply = (complaintId: string, reply: string) => {
    replyToComplaint(complaintId, reply);
    toast({
      title: 'تم إرسال الرد بنجاح',
      description: 'سيتم إرسال الرد للعميل عبر البريد الإلكتروني',
    });
  };

  // Bank management handlers
  const handleAddBank = () => {
    setSelectedBank(null);
    setIsBankDialogOpen(true);
  };

  const handleEditBank = (bank: ApiBankAccount) => {
    setSelectedBank(bank);
    setIsBankDialogOpen(true);
  };

  const handleSaveBank = async (data: Omit<ApiBankAccount, 'id' | 'createdAt'>) => {
    try {
      const formData = new FormData();
      formData.append('bank_name', data.bankName);
      formData.append('beneficiary_name', data.beneficiaryName);
      formData.append('iban', data.iban);
      if (data.accountNumber) formData.append('account_number', data.accountNumber);
      if (data.logo) formData.append('logo', data.logo);
      formData.append('is_active', data.isActive ? '1' : '0');
      // Ensure logo is sent as string for emoji logos
      // (backend accepts string, not file)

      if (selectedBank) {
        formData.append('_method', 'PUT');
        await updateBankAccountApi(selectedBank.id, formData);
        toast({ title: 'تم تحديث الحساب', description: 'تم حفظ التغييرات بنجاح' });
      } else {
        await createBankAccountApi(formData);
        toast({ title: 'تمت الإضافة', description: 'تم إضافة الحساب البنكي بنجاح' });
      }
      // Reload banks
      fetchBankAccountsApi().then(setLocalBanks).catch(() => {});
    } catch {
      toast({ title: 'حدث خطأ', variant: 'destructive' });
    }
  };

  const handleDeleteBank = async (bankId: string) => {
    try {
      await deleteBankAccountApi(bankId);
      setLocalBanks(prev => prev.filter(b => b.id !== bankId));
      toast({ title: 'تم الحذف', description: 'تم حذف الحساب البنكي', variant: 'destructive' });
    } catch {
      toast({ title: 'حدث خطأ', variant: 'destructive' });
    }
  };

  const handleToggleBankStatus = async (bankId: string) => {
    try {
      const result = await toggleBankAccountApi(bankId);
      setLocalBanks(prev => prev.map(b => b.id === bankId ? result : b));
      toast({ title: 'تم تحديث الحالة', description: 'تم تغيير حالة الحساب البنكي' });
    } catch {
      toast({ title: 'حدث خطأ', variant: 'destructive' });
    }
  };

  const stats = [
    {
      title: 'المستخدمين',
      value: dashboardStats ? dashboardStats.users.total.toString() : users.length.toString(),
      icon: UserCheck,
      change: dashboardStats ? `+${dashboardStats.users.new_today} اليوم` : '',
    },
    {
      title: 'الإعلانات النشطة',
      value: dashboardStats ? dashboardStats.products.active.toString() : localProducts.length.toString(),
      icon: ShoppingBag,
      change: '',
    },
    {
      title: 'الشكاوى المعلقة',
      value: dashboardStats ? dashboardStats.complaints.pending.toString() : complaints.filter((c) => c.status === 'pending').length.toString(),
      icon: MessageSquareWarning,
      change: '',
    },
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-DZ');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-DZ').format(price);
  };

  return (
    <>
      <AdminLayout
        title={menuItems.find((m) => m.id === activeTab)?.label || ''}
        username={currentUser.name || currentUser.username}
        avatar={currentUser.avatar}
        items={menuItems}
        activeItemId={activeTab}
        onSelectItem={(id) => setActiveTab(id as AdminTab)}
        onLogout={handleLogout}
      >
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6 animate-fade-in">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {stats.map((stat, index) => (
                    <Card key={index} className="shadow-soft border-primary/10">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                            <stat.icon className="h-6 w-6 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm text-muted-foreground truncate">{stat.title}</p>
                            <p className="text-2xl font-bold mt-0.5">{stat.value}</p>
                            <p className="text-xs text-primary mt-0.5">{stat.change}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Recent Activity */}
                <Card className="shadow-soft border-primary/10">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">أحدث الإعلانات</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="min-w-[200px]">المنتج</TableHead>
                            <TableHead className="min-w-[100px] text-center">السعر</TableHead>
                            <TableHead className="min-w-[100px] text-center">التاريخ</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {localProducts.slice(0, 5).map((product) => (
                            <TableRow key={product.id}>
                              <TableCell className="font-medium">{product.title}</TableCell>
                              <TableCell className="text-center">{formatPrice(product.price)} د.ج</TableCell>
                              <TableCell className="text-center">{formatDate(product.publishedDate)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Visitor Stats Tab */}
            {activeTab === 'visitor-stats' && (
              <div className="space-y-6 animate-fade-in">
                {/* Period selector */}
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="text-sm font-medium text-muted-foreground">الفترة:</p>
                  {[7, 14, 30, 90].map((d) => (
                    <Button
                      key={d}
                      variant={visitorDays === d ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setVisitorDays(d)}
                    >
                      {d} يوم
                    </Button>
                  ))}
                </div>

                {isLoadingVisitorStats ? (
                  <div className="text-center py-12 text-muted-foreground">جاري تحميل الإحصائيات...</div>
                ) : visitorStats ? (
                  <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      <Card className="shadow-soft border-primary/10">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                              <Eye className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">زوار اليوم</p>
                              <p className="text-2xl font-bold">{visitorStats.summary.today}</p>
                              <p className="text-xs text-muted-foreground">أمس: {visitorStats.summary.yesterday}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="shadow-soft border-primary/10">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30 shrink-0">
                              <TrendingUp className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">إجمالي الفترة</p>
                              <p className="text-2xl font-bold">{visitorStats.summary.total}</p>
                              <p className="text-xs text-muted-foreground">متوسط: {visitorStats.summary.average} / يوم</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="shadow-soft border-primary/10">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30 shrink-0">
                              <UserCheck className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">أعضاء مسجلين</p>
                              <p className="text-2xl font-bold">{visitorStats.summary.authenticated}</p>
                              <p className="text-xs text-muted-foreground">زوار: {visitorStats.summary.guests}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="shadow-soft border-primary/10">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-900/30 shrink-0">
                              <BarChart3 className="h-6 w-6 text-amber-600" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">أعلى يوم</p>
                              <p className="text-2xl font-bold">{visitorStats.summary.peak_count}</p>
                              <p className="text-xs text-muted-foreground">{visitorStats.summary.peak_day ? new Date(visitorStats.summary.peak_day).toLocaleDateString('ar-DZ') : '-'}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Daily Chart (bar-style using divs) */}
                    <Card className="shadow-soft border-primary/10">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">الزيارات اليومية</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <div className="flex items-end gap-1 min-w-[600px] h-48">
                            {visitorStats.daily.map((day) => {
                              const maxVal = Math.max(...visitorStats.daily.map(d => d.total), 1);
                              const heightPct = (day.total / maxVal) * 100;
                              const authPct = day.total > 0 ? (day.authenticated / day.total) * 100 : 0;
                              return (
                                <div key={day.date} className="flex-1 flex flex-col items-center gap-1 group relative">
                                  {/* Tooltip */}
                                  <div className="absolute bottom-full mb-2 hidden group-hover:block bg-popover border border-border text-popover-foreground text-xs rounded-lg p-2 shadow-lg z-10 whitespace-nowrap">
                                    <p className="font-semibold">{new Date(day.date).toLocaleDateString('ar-DZ', { month: 'short', day: 'numeric' })}</p>
                                    <p>إجمالي: {day.total}</p>
                                    <p>أعضاء: {day.authenticated}</p>
                                    <p>زوار: {day.guests}</p>
                                  </div>
                                  {/* Bar */}
                                  <div
                                    className="w-full rounded-t-sm bg-primary/20 relative overflow-hidden transition-all hover:bg-primary/30"
                                    style={{ height: `${Math.max(heightPct, 2)}%` }}
                                  >
                                    {/* Authenticated portion */}
                                    <div
                                      className="absolute bottom-0 inset-x-0 bg-primary rounded-t-sm"
                                      style={{ height: `${authPct}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          {/* X-axis labels */}
                          <div className="flex gap-1 min-w-[600px] mt-1">
                            {visitorStats.daily.map((day, i) => {
                              // Show label every few days to avoid clutter
                              const showLabel = visitorStats.daily.length <= 14 || i % Math.ceil(visitorStats.daily.length / 10) === 0;
                              return (
                                <div key={day.date} className="flex-1 text-center">
                                  {showLabel && (
                                    <span className="text-[10px] text-muted-foreground">
                                      {new Date(day.date).toLocaleDateString('ar-DZ', { month: 'short', day: 'numeric' })}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          {/* Legend */}
                          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 rounded-sm bg-primary" />
                              <span>أعضاء مسجلين</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 rounded-sm bg-primary/20" />
                              <span>زوار (غير مسجلين)</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Daily Table */}
                    <Card className="shadow-soft border-primary/10">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">تفاصيل يومية</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto max-h-80">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>التاريخ</TableHead>
                                <TableHead>إجمالي</TableHead>
                                <TableHead>أعضاء</TableHead>
                                <TableHead>زوار</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {[...visitorStats.daily].reverse().map((day) => (
                                <TableRow key={day.date}>
                                  <TableCell>{new Date(day.date).toLocaleDateString('ar-DZ', { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' })}</TableCell>
                                  <TableCell className="font-bold">{day.total}</TableCell>
                                  <TableCell>{day.authenticated}</TableCell>
                                  <TableCell>{day.guests}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">لا توجد إحصائيات بعد</div>
                )}
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <Card className="shadow-soft border-primary/10 animate-fade-in">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">إدارة المستخدمين</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-[180px]">المستخدم</TableHead>
                          <TableHead className="min-w-[180px]">البريد الإلكتروني</TableHead>
                          <TableHead className="min-w-[100px] text-center">تاريخ الانضمام</TableHead>
                          <TableHead className="min-w-[80px] text-center">الحالة</TableHead>
                          <TableHead className="min-w-[100px] text-center">الإجراء</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users
                          .filter((u) => !u.isAdmin)
                          .map((user) => (
                            <TableRow key={user.id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8 shrink-0">
                                    <AvatarImage src={user.avatar} />
                                    <AvatarFallback>{user.username.slice(0, 2)}</AvatarFallback>
                                  </Avatar>
                                  <span className="font-medium truncate">{user.username}</span>
                                </div>
                              </TableCell>
                              <TableCell dir="ltr" className="text-left">{user.email}</TableCell>
                              <TableCell className="text-center">{formatDate(user.joinDate)}</TableCell>
                              <TableCell className="text-center">
                                <Badge variant={user.isBanned ? 'destructive' : 'default'}>
                                  {user.isBanned ? 'محظور' : 'نشط'}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-center">
                                <Button
                                  variant={user.isBanned ? 'outline' : 'destructive'}
                                  size="sm"
                                  onClick={() => handleToggleBan(user.id)}
                                  className="gap-1"
                                >
                                  <Ban className="h-3 w-3" />
                                  <span className="hidden sm:inline">{user.isBanned ? 'إلغاء الحظر' : 'حظر'}</span>
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Products Tab */}
            {activeTab === 'products' && (
              <Card className="shadow-soft border-primary/10 animate-fade-in">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">إدارة الإعلانات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-[200px]">المنتج</TableHead>
                          <TableHead className="min-w-[100px] text-center">السعر</TableHead>
                          <TableHead className="min-w-[100px] text-center">الموقع</TableHead>
                          <TableHead className="min-w-[100px] text-center">التاريخ</TableHead>
                          <TableHead className="min-w-[100px] text-center">الإجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {localProducts.map((product) => (
                          <TableRow key={product.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.images[0]}
                                  alt={product.title}
                                  className="h-10 w-10 rounded-lg object-cover shrink-0"
                                />
                                <span className="font-medium truncate max-w-[180px]">
                                  {product.title}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{formatPrice(product.price)} د.ج</TableCell>
                            <TableCell className="text-center">{product.location.split(' - ')[0]}</TableCell>
                            <TableCell className="text-center">{formatDate(product.publishedDate)}</TableCell>
                            <TableCell>
                              <div className="flex gap-2 justify-center">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  asChild
                                >
                                  <Link to={`/product/${product.id}`}>
                                    <Eye className="h-3 w-3" />
                                  </Link>
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteProduct(product.id)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Complaints Tab */}
            {activeTab === 'complaints' && (
              <Card className="shadow-soft border-primary/10 animate-fade-in">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">الشكاوى والبلاغات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-[120px]">المستخدم</TableHead>
                          <TableHead className="min-w-[100px]">النوع</TableHead>
                          <TableHead className="min-w-[200px]">الموضوع</TableHead>
                          <TableHead className="min-w-[100px] text-center">التاريخ</TableHead>
                          <TableHead className="min-w-[100px] text-center">الحالة</TableHead>
                          <TableHead className="min-w-[150px] text-center">الإجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {complaints.map((complaint) => (
                          <TableRow key={complaint.id}>
                            <TableCell className="font-medium">{complaint.username}</TableCell>
                            <TableCell>
                              <Badge variant={complaint.issueType === 'fraud' ? 'destructive' : 'outline'}>
                                {getIssueTypeLabel(complaint.issueType)}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-[200px] truncate">{complaint.subject}</TableCell>
                            <TableCell className="text-center">{formatDate(complaint.date)}</TableCell>
                            <TableCell className="text-center">
                              <Badge
                                variant={complaint.status === 'pending' ? 'secondary' : 'default'}
                              >
                                {complaint.status === 'pending' ? 'جديد' : 'تم الحل'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2 justify-center">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleReplyToComplaint(complaint)}
                                  className="gap-1"
                                >
                                  <MessageCircle className="h-3 w-3" />
                                  <span className="hidden sm:inline">رد</span>
                                </Button>
                                {complaint.status === 'pending' && (
                                  <Button
                                    variant="default"
                                    size="sm"
                                    onClick={() => handleResolveComplaint(complaint.id)}
                                    className="gap-1"
                                  >
                                    <CheckCircle className="h-3 w-3" />
                                    <span className="hidden sm:inline">تم الحل</span>
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}


            {/* Banks Tab */}
            {activeTab === 'banks' && (
              <div className="space-y-6 animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">إدارة حسابات التحويل</h2>
                    <p className="text-sm text-muted-foreground">
                      إدارة الحسابات البنكية التي تظهر للمستخدمين
                    </p>
                  </div>
                  <Button onClick={handleAddBank} className="gap-2">
                    <Plus className="h-4 w-4" />
                    إضافة حساب جديد
                  </Button>
                </div>

                {/* Banks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {localBanks.map((bank) => (
                    <Card 
                      key={bank.id} 
                      className={cn(
                        "shadow-soft border-primary/10 transition-opacity",
                        !bank.isActive && "opacity-60"
                      )}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {bank.logo && bank.logo.startsWith('http') ? (
                              <img src={bank.logo} alt={bank.bankName} className="h-10 w-10 rounded object-contain" />
                            ) : (
                              <span className="text-3xl">{bank.logo || '🏦'}</span>
                            )}
                            <div>
                              <CardTitle className="text-base">{bank.bankName}</CardTitle>
                              <p className="text-xs text-muted-foreground">{bank.beneficiaryName}</p>
                            </div>
                          </div>
                          <Badge variant={bank.isActive ? 'default' : 'secondary'}>
                            {bank.isActive ? 'مفعّل' : 'معطّل'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">رقم IBAN</p>
                          <code className="block bg-muted px-3 py-2 rounded-lg text-sm font-mono" dir="ltr">
                            {bank.iban}
                          </code>
                        </div>
                        {bank.accountNumber && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">رقم الحساب</p>
                            <code className="block bg-muted px-3 py-2 rounded-lg text-sm font-mono" dir="ltr">
                              {bank.accountNumber}
                            </code>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-3 border-t border-border">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={bank.isActive}
                              onCheckedChange={() => handleToggleBankStatus(bank.id)}
                            />
                            <span className="text-xs text-muted-foreground">
                              {bank.isActive ? 'مفعّل' : 'معطّل'}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditBank(bank)}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteBank(bank.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {localBanks.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-muted/30 rounded-xl">
                      <Settings className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">لا توجد حسابات بنكية</h3>
                      <p className="text-muted-foreground mb-4">أضف حساباً بنكياً ليظهر للمستخدمين</p>
                      <Button onClick={handleAddBank}>
                        <Plus className="h-4 w-4 ml-2" />
                        إضافة حساب
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Deletion Logs Tab */}
            {activeTab === 'deletion-logs' && (
              <div className="space-y-6 animate-fade-in">
                {/* Stats Cards */}
                {(() => {
                  const stats = getStats();
                  const percentage = (count: number) => 
                    stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                  
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      <Card className="shadow-soft border-primary/10">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                              <CheckCircle className="h-6 w-6 text-primary" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-muted-foreground truncate">تم البيع عبر Marktplace</p>
                              <p className="text-2xl font-bold mt-0.5">{stats.soldPlatform}</p>
                              <p className="text-xs text-primary mt-0.5">{percentage(stats.soldPlatform)}% من الإجمالي</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="shadow-soft border-destructive/20">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-destructive/10 shrink-0">
                              <X className="h-6 w-6 text-destructive" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-muted-foreground truncate">تم البيع خارج الموقع</p>
                              <p className="text-2xl font-bold mt-0.5 text-destructive">{stats.soldExternal}</p>
                              <p className="text-xs text-destructive mt-0.5">{percentage(stats.soldExternal)}% تسرّب عمولات ⚠️</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="shadow-soft border-primary/10">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-muted shrink-0">
                              <Ban className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-muted-foreground truncate">تراجع عن البيع</p>
                              <p className="text-2xl font-bold mt-0.5">{stats.changedMind}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{percentage(stats.changedMind)}% من الإجمالي</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="shadow-soft border-primary/10">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-share/10 shrink-0">
                              <FileX className="h-6 w-6 text-share" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-muted-foreground truncate">إجمالي عمليات الحذف</p>
                              <p className="text-2xl font-bold mt-0.5">{stats.total}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">أخرى: {stats.other}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })()}

                {/* Deletion Logs Table */}
                <Card className="shadow-soft border-primary/10">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">سجل أسباب حذف الإعلانات</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="min-w-[150px]">المستخدم</TableHead>
                            <TableHead className="min-w-[180px]">المنتج</TableHead>
                            <TableHead className="min-w-[100px] text-center">السعر</TableHead>
                            <TableHead className="min-w-[150px] text-center">السبب</TableHead>
                            <TableHead className="min-w-[100px] text-center">التاريخ</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {deletionLogs.map((log) => (
                            <TableRow key={log.id}>
                              <TableCell className="font-medium">{log.sellerName}</TableCell>
                              <TableCell>{log.productTitle}</TableCell>
                              <TableCell className="text-center">{formatPrice(log.productPrice)} د.ج</TableCell>
                              <TableCell className="text-center">
                                <Badge 
                                  variant={log.reason === 'sold_external' ? 'destructive' : log.reason === 'sold_platform' ? 'default' : 'secondary'}
                                >
                                  {getReasonLabel(log.reason)}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-center">{formatDate(log.deletedAt)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                    
                    {deletionLogs.length === 0 && (
                      <div className="text-center py-12 text-muted-foreground">
                        <FileX className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>لا توجد سجلات حذف بعد</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Messaging Tab */}
            {activeTab === 'messaging' && (
              <div className="space-y-6 animate-fade-in">
                <Card className="shadow-soft border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Megaphone className="h-5 w-5" />
                      إرسال رسائل للمستخدمين
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {sendTo === 'specific' 
                        ? 'سيتم إرسال الرسالة إلى صندوق رسائل المستخدم مع إشعار مختصر'
                        : 'سيتم إرسال إشعار لجميع المستخدمين'
                      }
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Send To */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">إرسال إلى</label>
                      <Select value={sendTo} onValueChange={(value) => {
                        setSendTo(value);
                        if (value === 'all') setSelectedUserId('');
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر المستلم" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">كل المستخدمين</SelectItem>
                          <SelectItem value="specific">مستخدم محدد</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* User Search (if specific user) */}
                    {sendTo === 'specific' && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">اختر المستخدم</label>
                        {selectedUserId ? (
                          // Show selected user with option to change
                          <div className="flex items-center gap-3 p-3 border rounded-lg bg-primary/5">
                            {(() => {
                              const selectedUser = users.find(u => u.id === selectedUserId);
                              return selectedUser ? (
                                <>
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage src={selectedUser.avatar} />
                                    <AvatarFallback>{selectedUser.username.slice(0, 2)}</AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1">
                                    <p className="font-medium text-sm">{selectedUser.username}</p>
                                    <p className="text-xs text-muted-foreground">{selectedUser.email}</p>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedUserId('');
                                      setUserSearchQuery('');
                                    }}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </>
                              ) : null;
                            })()}
                          </div>
                        ) : (
                          // Show search and user list
                          <>
                            <div className="relative">
                              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                              <Input
                                placeholder="ابحث باسم المستخدم..."
                                value={userSearchQuery}
                                onChange={(e) => setUserSearchQuery(e.target.value)}
                                className="pr-10"
                              />
                            </div>
                            <div className="max-h-40 overflow-y-auto border rounded-lg divide-y">
                              {users
                                .filter(u => !u.isAdmin && u.username.toLowerCase().includes(userSearchQuery.toLowerCase()))
                                .map(user => (
                                  <button
                                    key={user.id}
                                    type="button"
                                    className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors text-right"
                                    onClick={() => {
                                      setSelectedUserId(user.id);
                                      setUserSearchQuery('');
                                    }}
                                  >
                                    <Avatar className="h-8 w-8">
                                      <AvatarImage src={user.avatar} />
                                      <AvatarFallback>{user.username.slice(0, 2)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                      <p className="font-medium text-sm">{user.username}</p>
                                      <p className="text-xs text-muted-foreground">{user.email}</p>
                                    </div>
                                  </button>
                                ))}
                              {users.filter(u => !u.isAdmin && u.username.toLowerCase().includes(userSearchQuery.toLowerCase())).length === 0 && (
                                <div className="p-4 text-center text-muted-foreground text-sm">
                                  لم يتم العثور على مستخدمين
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* Message Title */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">عنوان الرسالة</label>
                      <Input
                        placeholder="أدخل عنوان الرسالة..."
                        value={messageTitle}
                        onChange={(e) => setMessageTitle(e.target.value)}
                      />
                    </div>

                    {/* Message Body */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">نص الرسالة</label>
                      <Textarea
                        placeholder="اكتب محتوى الرسالة..."
                        value={messageBody}
                        onChange={(e) => setMessageBody(e.target.value)}
                        rows={4}
                        className="resize-none"
                      />
                    </div>

                    {/* Send Button */}
                    <Button
                      className="w-full gap-2"
                      disabled={
                        !messageTitle.trim() ||
                        !messageBody.trim() ||
                        (sendTo === 'specific' && !selectedUserId) ||
                        isSendingMessage
                      }
                      onClick={async () => {
                        setIsSendingMessage(true);
                        try {
                          await sendNotification({
                            userId: sendTo === 'all' ? 'all' : selectedUserId,
                            title: messageTitle.trim(),
                            message: messageBody.trim(),
                          });

                          const recipientText = sendTo === 'all' 
                            ? 'جميع المستخدمين' 
                            : users.find(u => u.id === selectedUserId)?.username || 'المستخدم المحدد';

                          toast({
                            title: sendTo === 'specific' ? 'تم إرسال الرسالة بنجاح' : 'تم إرسال الإشعار بنجاح',
                            description: sendTo === 'specific' 
                              ? `تم إرسال رسالة إلى ${recipientText} في صندوق الرسائل`
                              : `تم إرسال إشعار إلى ${recipientText}`,
                          });

                          // Reset form
                          setMessageTitle('');
                          setMessageBody('');
                          setSelectedUserId('');
                          setSendTo('all');
                          setUserSearchQuery('');
                        } catch (err) {
                          toast({
                            title: 'حدث خطأ',
                            description: 'فشل في إرسال الرسالة. حاول مرة أخرى.',
                            variant: 'destructive',
                          });
                        } finally {
                          setIsSendingMessage(false);
                        }
                      }}
                    >
                      <Send className="h-4 w-4" />
                      {isSendingMessage ? 'جاري الإرسال...' : (sendTo === 'specific' ? 'إرسال رسالة' : 'إرسال إشعار')}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Chat Monitor Tab */}
            {activeTab === 'chat-monitor' && (
              <div className="space-y-6 animate-fade-in">
                {/* Back to chat list when viewing messages */}
                {selectedAdminChat ? (
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => { setSelectedAdminChat(null); setAdminChatMessages([]); }}
                      >
                        <ArrowRight className="h-5 w-5" />
                      </Button>
                      <div className="flex-1">
                        <h3 className="font-semibold">
                          محادثة بين {selectedAdminChat.participants.map(p => p.name).join(' و ')}
                        </h3>
                        <p className="text-sm text-primary">{selectedAdminChat.productTitle}</p>
                      </div>
                      {/* Security warning buttons for each participant */}
                      <div className="flex gap-2">
                        {selectedAdminChat.participants.map(p => (
                          <Button
                            key={p.id}
                            variant="outline"
                            size="sm"
                            className="text-xs text-orange-600 border-orange-300 hover:bg-orange-50"
                            onClick={() => {
                              setSecurityWarningUserId(p.id);
                              setSecurityWarningOpen(true);
                            }}
                          >
                            <AlertTriangle className="h-3.5 w-3.5 ml-1" />
                            تنبيه {p.name}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Messages list */}
                    <Card className="shadow-soft border-primary/10">
                      <CardContent className="p-0">
                        <div className="max-h-[500px] overflow-y-auto p-4 space-y-3">
                          {isLoadingMessages ? (
                            <div className="text-center py-8 text-muted-foreground">جاري تحميل الرسائل...</div>
                          ) : adminChatMessages.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">لا توجد رسائل</div>
                          ) : (
                            adminChatMessages.map((msg) => {
                              const sender = selectedAdminChat.participants.find(p => String(p.id) === String(msg.senderId));
                              return (
                                <div key={msg.id} className="flex gap-3 items-start group">
                                  <Avatar className="h-8 w-8 flex-shrink-0 mt-0.5">
                                    <AvatarImage src={msg.senderAvatar || ''} />
                                    <AvatarFallback className="text-xs">{(msg.senderName || '?').slice(0, 2)}</AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-sm">
                                        {msg.senderName || sender?.name || 'غير معروف'}
                                      </span>
                                      {msg.senderUsername && (
                                        <span className="text-xs text-muted-foreground">@{msg.senderUsername}</span>
                                      )}
                                      <span className="text-[10px] text-muted-foreground mr-auto">
                                        {msg.timestamp ? new Date(msg.timestamp).toLocaleString('ar-DZ') : ''}
                                      </span>
                                    </div>
                                    <p className="text-sm mt-0.5">{msg.text}</p>
                                    <div className="flex items-center gap-1 mt-0.5">
                                      {msg.isRead ? (
                                        <span className="text-[10px] text-blue-500 flex items-center gap-0.5">
                                          <CheckCheck className="h-3 w-3" /> تمت القراءة
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                          <CheckCheck className="h-3 w-3" /> لم تُقرأ
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {/* Delete message button */}
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                                    disabled={isDeletingMessage === msg.id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteMessage(msg.id);
                                    }}
                                    title="حذف الرسالة"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <>
                    <Card className="shadow-soft border-primary/10">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <MessagesSquare className="h-5 w-5" />
                          مراقبة محادثات المستخدمين
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Search */}
                        <div className="relative">
                          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="ابحث باسم المستخدم أو المنتج..."
                            value={adminChatSearch}
                            onChange={(e) => setAdminChatSearch(e.target.value)}
                            className="pr-10"
                          />
                        </div>

                        {/* Chat list */}
                        {isLoadingChats ? (
                          <div className="text-center py-8 text-muted-foreground">جاري تحميل المحادثات...</div>
                        ) : adminChats.length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground">لا توجد محادثات</div>
                        ) : (
                          <div className="border rounded-lg divide-y max-h-[500px] overflow-y-auto">
                            {adminChats.map((chat) => (
                              <div
                                key={chat.id}
                                className="flex items-center gap-3 p-3 hover:bg-muted/50 cursor-pointer transition-colors"
                                onClick={() => handleViewChatMessages(chat)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleViewChatMessages(chat); }}
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    {chat.participants.map((p, i) => (
                                      <span key={p.id}>
                                        <span className="font-semibold text-sm">{p.name}</span>
                                        {p.username && <span className="text-xs text-muted-foreground"> @{p.username}</span>}
                                        {i < chat.participants.length - 1 && <span className="text-muted-foreground mx-1">↔</span>}
                                      </span>
                                    ))}
                                  </div>
                                  <p className="text-xs text-primary mt-0.5 truncate">{chat.productTitle}</p>
                                  <p className="text-xs text-muted-foreground truncate mt-0.5">{chat.lastMessage}</p>
                                </div>
                                <div className="flex-shrink-0 text-left">
                                  <span className="text-[10px] text-muted-foreground block">
                                    {chat.lastMessageTime ? new Date(chat.lastMessageTime).toLocaleDateString('ar-DZ') : ''}
                                  </span>
                                  <Button variant="ghost" size="sm" className="h-7 text-xs mt-1">
                                    <Eye className="h-3.5 w-3.5 ml-1" />
                                    عرض
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            )}

            {/* Platform Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-6 animate-fade-in">
                {/* Admin Profile Card */}
                <Card className="shadow-soft border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      الملف الشخصي للمدير
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Avatar Upload */}
                    <div className="flex items-center gap-6">
                      <div className="relative group">
                        <Avatar className="h-20 w-20 border-2 border-primary/20">
                          <AvatarImage src={adminAvatarPreview || currentUser?.avatar} alt="المدير" />
                          <AvatarFallback className="text-2xl">{(currentUser?.name || currentUser?.username || 'A').slice(0, 2)}</AvatarFallback>
                        </Avatar>
                        <label
                          htmlFor="admin-avatar-upload"
                          className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Image className="h-5 w-5 text-white" />
                        </label>
                        <input
                          id="admin-avatar-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setAdminAvatarFile(file);
                              setAdminAvatarPreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </div>
                      <div className="flex-1 space-y-2">
                        <Label htmlFor="adminName">اسم المدير</Label>
                        <Input
                          id="adminName"
                          value={editAdminName}
                          onChange={(e) => setEditAdminName(e.target.value)}
                          placeholder="أدخل اسم المدير..."
                        />
                      </div>
                    </div>

                    <Button
                      className="gap-2"
                      disabled={isSavingProfile || (!adminAvatarFile && editAdminName === (currentUser?.name || currentUser?.username || ''))}
                      onClick={async () => {
                        setIsSavingProfile(true);
                        try {
                          const payload: any = { name: editAdminName || currentUser?.name || currentUser?.username };
                          if (adminAvatarFile) {
                            payload.avatar = adminAvatarFile;
                          }
                          const updated = await updateProfileApi(payload);
                          updateUser({
                            name: updated.name,
                            username: updated.name || updated.username,
                            avatar: updated.avatar || currentUser?.avatar || '',
                          });
                          setAdminAvatarFile(null);
                          toast({ title: 'تم تحديث الملف الشخصي بنجاح' });
                        } catch {
                          toast({ title: 'حدث خطأ أثناء التحديث', variant: 'destructive' });
                        }
                        setIsSavingProfile(false);
                      }}
                    >
                      <Save className="h-4 w-4" />
                      {isSavingProfile ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                    </Button>
                  </CardContent>
                </Card>

                {/* Password Change Card */}
                <Card className="shadow-soft border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Lock className="h-5 w-5" />
                      تغيير كلمة المرور
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">كلمة المرور الحالية</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showCurrentPw ? 'text' : 'password'}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="أدخل كلمة المرور الحالية"
                        />
                        <button
                          type="button"
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          onClick={() => setShowCurrentPw(!showCurrentPw)}
                        >
                          {showCurrentPw ? <Eye className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword">كلمة المرور الجديدة</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showNewPw ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="أدخل كلمة المرور الجديدة"
                        />
                        <button
                          type="button"
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          onClick={() => setShowNewPw(!showNewPw)}
                        >
                          {showNewPw ? <Eye className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {newPassword.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {[newPassword.length >= 8, /[a-z]/.test(newPassword), /[A-Z]/.test(newPassword), /[0-9]/.test(newPassword)].map((ok, i) => (
                            <div key={i} className={cn('h-1.5 flex-1 rounded-full', ok ? 'bg-primary' : 'bg-muted')} />
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        8 أحرف على الأقل، حرف كبير وصغير ورقم
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmNewPassword">تأكيد كلمة المرور الجديدة</Label>
                      <Input
                        id="confirmNewPassword"
                        type="password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="أعد إدخال كلمة المرور الجديدة"
                      />
                      {confirmNewPassword && newPassword !== confirmNewPassword && (
                        <p className="text-xs text-destructive">كلمات المرور غير متطابقة</p>
                      )}
                    </div>

                    <Button
                      className="w-full gap-2"
                      disabled={
                        isSavingPassword ||
                        !currentPassword ||
                        !newPassword ||
                        newPassword !== confirmNewPassword ||
                        newPassword.length < 8 ||
                        !/[a-z]/.test(newPassword) ||
                        !/[A-Z]/.test(newPassword) ||
                        !/[0-9]/.test(newPassword)
                      }
                      onClick={async () => {
                        setIsSavingPassword(true);
                        try {
                          await changePasswordApi({
                            current_password: currentPassword,
                            password: newPassword,
                            password_confirmation: confirmNewPassword,
                          });
                          toast({ title: 'تم تغيير كلمة المرور بنجاح' });
                          setCurrentPassword('');
                          setNewPassword('');
                          setConfirmNewPassword('');
                        } catch (error: any) {
                          const msg = error?.response?.data?.message || 'كلمة المرور الحالية غير صحيحة';
                          toast({ title: 'خطأ', description: msg, variant: 'destructive' });
                        }
                        setIsSavingPassword(false);
                      }}
                    >
                      <Lock className="h-4 w-4" />
                      {isSavingPassword ? 'جاري التغيير...' : 'تغيير كلمة المرور'}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="shadow-soft border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Sliders className="h-5 w-5" />
                      نص التعهد
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Pledge Text */}
                    <div className="space-y-2">
                      <Label htmlFor="pledgeText">نص القسم والتعهد</Label>
                      <Textarea
                        id="pledgeText"
                        value={editPledgeText}
                        onChange={(e) => setEditPledgeText(e.target.value)}
                        rows={8}
                        className="resize-y font-arabic"
                        placeholder="أدخل نص التعهد..."
                      />
                    </div>

                    {/* Preview */}
                    <div className="space-y-2">
                      <Label>معاينة النص النهائي</Label>
                      <div className="p-4 rounded-lg bg-muted/50 border border-border text-sm leading-relaxed whitespace-pre-line">
                        <p className="font-semibold mb-2">بسم الله الرحمن الرحيم</p>
                        {formatPledgeText(editPledgeText)}
                      </div>
                    </div>

                    {/* Save Button */}
                    <Button
                      className="w-full gap-2"
                      disabled={isSavingSettings}
                      onClick={async () => {
                        setIsSavingSettings(true);
                        await new Promise(resolve => setTimeout(resolve, 500));

                        updateSettings({
                          pledgeText: editPledgeText,
                        });

                        toast({
                          title: 'تم حفظ الإعدادات بنجاح',
                          description: 'تم تحديث نص التعهد',
                        });

                        setIsSavingSettings(false);
                      }}
                    >
                      <Save className="h-4 w-4" />
                      {isSavingSettings ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
      </AdminLayout>

      {/* Reply Complaint Dialog */}
      <ReplyComplaintDialog
        open={isReplyDialogOpen}
        onOpenChange={setIsReplyDialogOpen}
        complaint={selectedComplaint}
        onSendReply={handleSendReply}
      />

      {/* Bank Account Dialog */}
      <BankAccountDialog
        open={isBankDialogOpen}
        onOpenChange={setIsBankDialogOpen}
        bank={selectedBank}
        onSave={handleSaveBank}
      />

      {/* Security Warning Dialog */}
      <Dialog open={securityWarningOpen} onOpenChange={setSecurityWarningOpen}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-orange-600">
              <Shield className="h-5 w-5" />
              إرسال تنبيه أمان
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Target user info */}
            {securityWarningUserId && (
              <div className="text-sm text-muted-foreground">
                سيتم إرسال التنبيه إلى المستخدم:{' '}
                <span className="font-semibold text-foreground">
                  {selectedAdminChat?.participants.find(p => p.id === securityWarningUserId)?.name ||
                    users.find(u => u.id === securityWarningUserId)?.name ||
                    securityWarningUserId}
                </span>
              </div>
            )}

            {/* Reason selector */}
            <div className="space-y-2">
              <Label>سبب التنبيه</Label>
              <Select value={securityWarningReason} onValueChange={setSecurityWarningReason}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر السبب" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bad_language">استخدام ألفاظ غير لائقة</SelectItem>
                  <SelectItem value="external_transfer">محاولة تحويل خارجي</SelectItem>
                  <SelectItem value="spam">إرسال رسائل مزعجة</SelectItem>
                  <SelectItem value="fraud">محاولة احتيال</SelectItem>
                  <SelectItem value="harassment">تحرش أو مضايقة</SelectItem>
                  <SelectItem value="other">مخالفة أخرى</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Custom message */}
            <div className="space-y-2">
              <Label>رسالة إضافية (اختياري)</Label>
              <Textarea
                placeholder="أدخل رسالة توضيحية إضافية..."
                value={securityWarningMessage}
                onChange={(e) => setSecurityWarningMessage(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setSecurityWarningOpen(false)}>
              إلغاء
            </Button>
            <Button
              className="bg-orange-600 hover:bg-orange-700 text-white"
              disabled={isSendingWarning || !securityWarningUserId}
              onClick={handleSendSecurityWarning}
            >
              <AlertTriangle className="h-4 w-4 ml-1" />
              {isSendingWarning ? 'جاري الإرسال...' : 'إرسال التنبيه'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Admin;
