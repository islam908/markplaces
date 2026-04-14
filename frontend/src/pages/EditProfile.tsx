import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Camera, Eye, EyeOff, Lock, Loader2, ArrowRight, User, Shield, ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateProfileApi, changePasswordApi } from '@/services/authService';
import { extractErrorMessage } from '@/lib/api';
import { fetchUploadLimitsApi, type UploadLimits } from '@/services/productsService';
import { useEffect } from 'react';

const EditProfile = () => {
  const { currentUser, isAuthenticated, updateUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Upload limits
  const [uploadLimits, setUploadLimits] = useState<UploadLimits | null>(null);

  // Profile fields
  const [name, setName] = useState(currentUser?.username || '');
  const [username, setUsername] = useState(currentUser?.handle || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [avatarPreview, setAvatarPreview] = useState(currentUser?.avatar || '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  useEffect(() => {
    fetchUploadLimitsApi().then(setUploadLimits).catch(() => {});
  }, []);

  if (!isAuthenticated || !currentUser) {
    return (
      <Layout>
        <div className="container py-20 text-center" dir="rtl">
          <h1 className="text-2xl font-bold mb-4">يجب تسجيل الدخول أولاً</h1>
          <Button asChild>
            <Link to="/login">تسجيل الدخول</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side size check
    const maxKb = uploadLimits?.avatar?.maxSizeKb ?? 10240;
    if (file.size > maxKb * 1024) {
      toast({
        title: 'خطأ',
        description: `حجم الصورة يتجاوز الحد الأقصى (${uploadLimits?.avatar?.maxSizeHuman ?? '10 MB'})`,
        variant: 'destructive',
      });
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({ title: 'خطأ', description: 'يرجى إدخال الاسم', variant: 'destructive' });
      return;
    }

    setIsSavingProfile(true);
    try {
      const apiUser = await updateProfileApi({
        name: name.trim(),
        username: username.trim() || undefined,
        phone: phone.trim() || undefined,
        avatar: avatarFile || undefined,
      });

      updateUser({
        username: apiUser.name || apiUser.username,
        handle: apiUser.username,
        phone: apiUser.phone ?? undefined,
        avatar:
          apiUser.avatar ||
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
      });

      setAvatarFile(null);
      toast({ title: 'تم الحفظ', description: 'تم تحديث الملف الشخصي بنجاح' });
    } catch (error) {
      toast({ title: 'خطأ', description: extractErrorMessage(error), variant: 'destructive' });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword) {
      toast({ title: 'خطأ', description: 'يرجى إدخال كلمة المرور الحالية', variant: 'destructive' });
      return;
    }
    if (!newPassword) {
      toast({ title: 'خطأ', description: 'يرجى إدخال كلمة المرور الجديدة', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 8) {
      toast({ title: 'خطأ', description: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل', variant: 'destructive' });
      return;
    }
    if (!/[a-z]/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      toast({ title: 'خطأ', description: 'كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم', variant: 'destructive' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: 'خطأ', description: 'كلمة المرور الجديدة غير متطابقة', variant: 'destructive' });
      return;
    }
    if (currentPassword === newPassword) {
      toast({ title: 'خطأ', description: 'كلمة المرور الجديدة يجب أن تختلف عن الحالية', variant: 'destructive' });
      return;
    }

    setIsSavingPassword(true);
    try {
      await changePasswordApi({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      toast({ title: 'تم الحفظ', description: 'تم تغيير كلمة المرور بنجاح' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast({ title: 'خطأ', description: extractErrorMessage(error), variant: 'destructive' });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <Layout>
      <div className="container max-w-2xl py-8" dir="rtl">
        {/* Back Button */}
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة للملف الشخصي</span>
        </Link>

        <h1 className="text-2xl md:text-3xl font-bold mb-8">تعديل الملف الشخصي</h1>

        {/* ─── Profile Info Card ─────────────────────────── */}
        <Card className="shadow-soft border-primary/10 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5 text-primary" />
              المعلومات الشخصية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              {/* Avatar Section */}
              <div className="flex items-center gap-6">
                <div className="relative shrink-0">
                  <Avatar className="h-28 w-28 border-4 border-primary/20 shadow-lg">
                    <AvatarImage src={avatarPreview} alt={name} />
                    <AvatarFallback className="text-3xl">{name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <label
                    htmlFor="avatar-upload"
                    className="absolute bottom-1 left-1 bg-primary text-primary-foreground rounded-full p-2.5 cursor-pointer hover:bg-primary/90 transition-colors shadow-md"
                  >
                    <Camera className="h-4 w-4" />
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">الصورة الشخصية</p>
                  <p className="text-sm text-muted-foreground">
                    اضغط على الأيقونة لتغيير الصورة
                  </p>
                  {uploadLimits && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <ImageIcon className="h-3 w-3" />
                      أقصى حجم {uploadLimits.avatar.maxSizeHuman} — {uploadLimits.avatar.allowedTypes.join(', ')}
                    </p>
                  )}
                </div>
              </div>

              <Separator />

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="edit-name">الاسم الكامل *</Label>
                <Input
                  id="edit-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="أدخل اسمك الكامل"
                  required
                />
              </div>

              {/* Username */}
              <div className="space-y-2">
                <Label htmlFor="edit-username">اسم المستخدم</Label>
                <Input
                  id="edit-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="أدخل اسم المستخدم"
                  dir="ltr"
                  className="text-left"
                />
                <p className="text-xs text-muted-foreground">أحرف إنجليزية وأرقام وشرطات فقط</p>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="edit-phone">رقم الهاتف</Label>
                <Input
                  id="edit-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05xxxxxxxx"
                  dir="ltr"
                  className="text-left"
                  type="tel"
                />
              </div>

              {/* Email (read-only) */}
              <div className="space-y-2">
                <Label htmlFor="edit-email">البريد الإلكتروني</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={currentUser.email}
                  disabled
                  className="bg-muted"
                  dir="ltr"
                />
                <p className="text-xs text-muted-foreground">لا يمكن تغيير البريد الإلكتروني</p>
              </div>

              {/* Submit */}
              <Button type="submit" className="w-full" size="lg" disabled={isSavingProfile}>
                {isSavingProfile ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin ml-2" />
                    جاري الحفظ...
                  </>
                ) : (
                  'حفظ المعلومات الشخصية'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* ─── Security Card ────────────────────────────── */}
        <Card className="shadow-soft border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="h-5 w-5 text-primary" />
              إعدادات الأمان
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              {/* Current Password */}
              <div className="space-y-2">
                <Label htmlFor="edit-currentPassword">كلمة المرور الحالية</Label>
                <div className="relative">
                  <Input
                    id="edit-currentPassword"
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور الحالية"
                    className="pl-10"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-2">
                <Label htmlFor="edit-newPassword">كلمة المرور الجديدة</Label>
                <div className="relative">
                  <Input
                    id="edit-newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور الجديدة (8 أحرف على الأقل)"
                    className="pl-10"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {/* Password Strength */}
                {newPassword.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((level) => {
                        const strength = 
                          (newPassword.length >= 8 ? 1 : 0) +
                          (/[a-z]/.test(newPassword) ? 1 : 0) +
                          (/[A-Z]/.test(newPassword) ? 1 : 0) +
                          (/[0-9]/.test(newPassword) ? 1 : 0);
                        const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
                        return (
                          <div
                            key={level}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              level <= strength ? colors[strength - 1] : 'bg-muted'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <div className="text-xs text-muted-foreground space-y-0.5" dir="rtl">
                      <p className={newPassword.length >= 8 ? 'text-green-600' : 'text-red-500'}>
                        {newPassword.length >= 8 ? '✓' : '✗'} 8 أحرف على الأقل
                      </p>
                      <p className={/[a-z]/.test(newPassword) ? 'text-green-600' : 'text-red-500'}>
                        {/[a-z]/.test(newPassword) ? '✓' : '✗'} حرف صغير (a-z)
                      </p>
                      <p className={/[A-Z]/.test(newPassword) ? 'text-green-600' : 'text-red-500'}>
                        {/[A-Z]/.test(newPassword) ? '✓' : '✗'} حرف كبير (A-Z)
                      </p>
                      <p className={/[0-9]/.test(newPassword) ? 'text-green-600' : 'text-red-500'}>
                        {/[0-9]/.test(newPassword) ? '✓' : '✗'} رقم (0-9)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="edit-confirmPassword">تأكيد كلمة المرور الجديدة</Label>
                <div className="relative">
                  <Input
                    id="edit-confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="أعد إدخال كلمة المرور الجديدة"
                    className="pl-10"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button type="submit" variant="outline" className="w-full" size="lg" disabled={isSavingPassword}>
                {isSavingPassword ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin ml-2" />
                    جاري الحفظ...
                  </>
                ) : (
                  <span className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    تغيير كلمة المرور
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default EditProfile;
