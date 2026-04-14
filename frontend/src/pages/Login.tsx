import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { extractErrorMessage } from '@/lib/api';
import { sendOtpApi, verifyOtpApi } from '@/services/authService';
import { ArrowRight, Loader2, ArrowLeft, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  // Mode toggle: true = Login, false = Sign Up
  const [isLogin, setIsLogin] = useState(true);
  
  // Form fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Loading state
  const [isLoading, setIsLoading] = useState(false);
  
  // OTP verification state
  const [otpStep, setOtpStep] = useState<'form' | 'otp'>('form');
  const [otpCode, setOtpCode] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  
  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Forgot password state
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetLoading, setIsResetLoading] = useState(false);

  const resetForm = () => {
    setFullName('');
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setOtpStep('form');
    setOtpCode('');
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  // OTP countdown timer
  useState(() => {
    if (otpCountdown <= 0) return;
    const timer = setInterval(() => {
      setOtpCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  });

  // Send OTP to email
  const handleSendOtp = async () => {
    if (!email.trim()) {
      toast({ title: 'خطأ', description: 'يرجى إدخال البريد الإلكتروني', variant: 'destructive' });
      return;
    }
    if (!fullName.trim() || !username.trim()) {
      toast({ title: 'خطأ', description: 'يرجى ملء جميع الحقول أولاً', variant: 'destructive' });
      return;
    }
    if (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      toast({ title: 'خطأ', description: 'يرجى تعيين كلمة مرور قوية أولاً', variant: 'destructive' });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: 'خطأ', description: 'كلمات المرور غير متطابقة', variant: 'destructive' });
      return;
    }

    setOtpSending(true);
    try {
      await sendOtpApi({ email });
      setOtpStep('otp');
      setOtpCountdown(60);
      toast({ title: 'تم الإرسال', description: 'تم إرسال رمز التحقق إلى بريدك الإلكتروني' });
      // Start a real countdown
      const timer = setInterval(() => {
        setOtpCountdown((prev) => {
          if (prev <= 1) { clearInterval(timer); return 0; }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      toast({ title: 'خطأ', description: extractErrorMessage(error), variant: 'destructive' });
    } finally {
      setOtpSending(false);
    }
  };

  // Google Sign-In handler (OAuth2 popup flow — works everywhere)
  const tokenClientRef = useRef<any>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!googleClientId) return;

    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const google = (window as any).google;
      if (google?.accounts?.oauth2) {
        tokenClientRef.current = google.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: 'openid email profile',
          callback: () => {}, // will be overridden on each click
        });
      }
    };
    document.head.appendChild(script);
    return () => { document.head.removeChild(script); };
  }, []);

  const handleGoogleSignIn = () => {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!googleClientId) {
      toast({ title: 'خطأ', description: 'لم يتم تهيئة تسجيل الدخول بـ Google', variant: 'destructive' });
      return;
    }

    const client = tokenClientRef.current;
    if (!client) {
      toast({ title: 'خطأ', description: 'جاري تحميل خدمة Google، حاول مرة أخرى', variant: 'destructive' });
      return;
    }

    // Override the callback for this click
    client.callback = async (tokenResponse: any) => {
      if (tokenResponse.error) {
        toast({ title: 'خطأ', description: 'فشل تسجيل الدخول بـ Google', variant: 'destructive' });
        setGoogleLoading(false);
        // Reset viewport after popup closes on mobile
        window.scrollTo(0, 0);
        return;
      }

      try {
        setGoogleLoading(true);
        // Reset viewport after popup closes on mobile
        window.scrollTo(0, 0);
        // Fetch user info from Google using the access token
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const profile = await res.json();

        await loginWithGoogle({
          google_id: profile.sub,
          email: profile.email,
          name: profile.name,
          avatar: profile.picture,
        });
        toast({ title: 'تم تسجيل الدخول', description: 'مرحباً بك!' });
        navigate('/');
      } catch (error) {
        toast({ title: 'خطأ', description: extractErrorMessage(error), variant: 'destructive' });
      } finally {
        setGoogleLoading(false);
      }
    };

    client.requestAccessToken();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!email.trim() || !password.trim()) {
      toast({
        title: 'خطأ',
        description: 'يرجى ملء جميع الحقول المطلوبة',
        variant: 'destructive',
      });
      return;
    }

    // Sign Up specific validation
    if (!isLogin) {
      if (!fullName.trim()) {
        toast({
          title: 'خطأ',
          description: 'يرجى إدخال الاسم الكامل',
          variant: 'destructive',
        });
        return;
      }

      if (!username.trim()) {
        toast({
          title: 'خطأ',
          description: 'يرجى إدخال اسم المستخدم',
          variant: 'destructive',
        });
        return;
      }
      
      if (password !== confirmPassword) {
        toast({
          title: 'خطأ',
          description: 'كلمات المرور غير متطابقة',
          variant: 'destructive',
        });
        return;
      }
      
      if (password.length < 8) {
        toast({
          title: 'خطأ',
          description: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل',
          variant: 'destructive',
        });
        return;
      }

      if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
        toast({
          title: 'خطأ',
          description: 'كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم',
          variant: 'destructive',
        });
        return;
      }
    }

    setIsLoading(true);
    
    try {
      if (isLogin) {
        // ── Login via API ────────────────────────────────
        await login(email, password);
        toast({
          title: 'تم تسجيل الدخول',
          description: 'مرحباً بك مجدداً!',
        });
        navigate('/');
      } else {
        // ── OTP step: verify code then register ──────────
        if (otpStep === 'form') {
          // First click → send OTP
          await handleSendOtp();
          return;
        }

        // Verify OTP then register
        if (!otpCode.trim() || otpCode.length !== 6) {
          toast({ title: 'خطأ', description: 'يرجى إدخال رمز التحقق المكون من 6 أرقام', variant: 'destructive' });
          return;
        }

        await verifyOtpApi({ email, code: otpCode });
        await register({
          name: fullName,
          username,
          email,
          password,
          password_confirmation: confirmPassword,
        });
        toast({
          title: 'تم إنشاء الحساب',
          description: `مرحباً بك في ${import.meta.env.VITE_APP_NAME}!`,
        });
        navigate('/');
      }
    } catch (error) {
      toast({
        title: 'خطأ',
        description: extractErrorMessage(error),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resetEmail.trim()) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال البريد الإلكتروني',
        variant: 'destructive',
      });
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(resetEmail)) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال بريد إلكتروني صحيح',
        variant: 'destructive',
      });
      return;
    }

    setIsResetLoading(true);
    
    // TODO: Connect to password reset API when available
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    setIsResetLoading(false);
    
    toast({
      title: 'تم الإرسال',
      description: 'تم إرسال رابط الاستعادة إلى بريدك الإلكتروني بنجاح',
    });

    // Close modal after 2 seconds
    setTimeout(() => {
      setIsForgotPasswordOpen(false);
      setResetEmail('');
    }, 2000);
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex items-center justify-center bg-gradient-to-bl from-primary/5 via-background to-sand/20 p-4 overflow-x-hidden">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <span className="text-3xl font-bold text-primary font-bold">{import.meta.env.VITE_APP_NAME}</span>
        </Link>

        <Card className="shadow-soft-lg border-primary/10">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {isLogin ? 'أهلاً بك' : 'إنشاء حساب جديد'}
            </CardTitle>
            <CardDescription>
              {isLogin 
                ? 'سجل دخولك للبدء في البيع والشراء' 
                : `أنشئ حسابك للانضمام إلى مجتمع ${import.meta.env.VITE_APP_NAME}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name - Sign Up only */}
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="fullName">الاسم الكامل</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="أدخل اسمك الكامل"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required={!isLogin}
                    className="text-right"
                  />
                </div>
              )}

              {/* Username - Sign Up only */}
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="username">اسم المستخدم</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="مثال: ahmed_123"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required={!isLogin}
                    dir="ltr"
                    className="text-left"
                  />
                  <p className="text-xs text-muted-foreground">
                    أحرف إنجليزية وأرقام وشرطات فقط
                  </p>
                </div>
              )}

              {/* Email - Both modes */}
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  dir="ltr"
                  className="text-left"
                />
              </div>

              {/* Password - Both modes */}
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="أدخل كلمة المرور"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    dir="ltr"
                    className="text-left pl-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Password Strength Indicator - Sign Up only */}
              {!isLogin && password.length > 0 && (
                <div className="space-y-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => {
                      const strength = 
                        (password.length >= 8 ? 1 : 0) +
                        (/[a-z]/.test(password) ? 1 : 0) +
                        (/[A-Z]/.test(password) ? 1 : 0) +
                        (/[0-9]/.test(password) ? 1 : 0);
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
                    <p className={password.length >= 8 ? 'text-green-600' : 'text-red-500'}>
                      {password.length >= 8 ? '✓' : '✗'} 8 أحرف على الأقل
                    </p>
                    <p className={/[a-z]/.test(password) ? 'text-green-600' : 'text-red-500'}>
                      {/[a-z]/.test(password) ? '✓' : '✗'} حرف صغير (a-z)
                    </p>
                    <p className={/[A-Z]/.test(password) ? 'text-green-600' : 'text-red-500'}>
                      {/[A-Z]/.test(password) ? '✓' : '✗'} حرف كبير (A-Z)
                    </p>
                    <p className={/[0-9]/.test(password) ? 'text-green-600' : 'text-red-500'}>
                      {/[0-9]/.test(password) ? '✓' : '✗'} رقم (0-9)
                    </p>
                  </div>
                </div>
              )}

              {/* Confirm Password - Sign Up only */}
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="أعد إدخال كلمة المرور"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required={!isLogin}
                      dir="ltr"
                      className="text-left pl-10"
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
              )}

              {/* Forgot Password Link - Login only */}
              {isLogin && (
                <div className="text-start">
                  <button
                    type="button"
                    onClick={() => setIsForgotPasswordOpen(true)}
                    className="text-sm text-primary hover:text-primary/80 hover:underline transition-colors"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
              )}

              {/* OTP Input - Sign Up step 2 */}
              {!isLogin && otpStep === 'otp' && (
                <div className="space-y-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="text-center">
                    <p className="text-sm font-medium">تم إرسال رمز التحقق إلى</p>
                    <p className="text-sm text-primary font-mono" dir="ltr">{email}</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="otpCode">رمز التحقق</Label>
                    <Input
                      id="otpCode"
                      type="text"
                      inputMode="numeric"
                      placeholder="000000"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      dir="ltr"
                      className="text-center text-lg tracking-[0.5em] font-mono"
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <button
                      type="button"
                      onClick={() => { setOtpStep('form'); setOtpCode(''); }}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      تعديل البريد
                    </button>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpCountdown > 0 || otpSending}
                      className="text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
                    >
                      {otpCountdown > 0 ? `إعادة الإرسال (${otpCountdown}ث)` : 'إعادة الإرسال'}
                    </button>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button type="submit" className="w-full" disabled={isLoading || otpSending}>
                {isLoading 
                  ? (isLogin ? 'جاري الدخول...' : (otpStep === 'otp' ? 'جاري التحقق...' : 'جاري الإرسال...'))
                  : (isLogin ? 'تسجيل الدخول' : (otpStep === 'otp' ? 'تأكيد وإنشاء الحساب' : 'التالي - إرسال رمز التحقق'))}
              </Button>
            </form>

            {/* Mode Toggle */}
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={toggleMode}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {isLogin 
                  ? 'ليس لديك حساب؟ أنشئ حساباً جديداً' 
                  : 'لديك حساب بالفعل؟ سجل دخولك'}
              </button>
            </div>

            {/* Divider */}
            <div className="mt-6 relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-3 text-muted-foreground">أو</span>
              </div>
            </div>

            {/* Google Sign-In */}
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                className="w-full gap-3"
                onClick={handleGoogleSignIn}
                disabled={isLoading || googleLoading}
              >
                {googleLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                )}
                <span>{googleLoading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول بحساب Google'}</span>
              </Button>
            </div>

            <div className="mt-4 text-center">
              <Link
                to="/"
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
              >
                <ArrowRight className="h-4 w-4" />
                <span>العودة للرئيسية</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Forgot Password Dialog */}
      <Dialog open={isForgotPasswordOpen} onOpenChange={setIsForgotPasswordOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">استعادة كلمة المرور</DialogTitle>
            <DialogDescription className="text-center">
              أدخل بريدك الإلكتروني وسنرسل لك رابطاً لتعيين كلمة مرور جديدة
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resetEmail">البريد الإلكتروني</Label>
              <Input
                id="resetEmail"
                type="email"
                placeholder="example@email.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                dir="ltr"
                className="text-left"
                disabled={isResetLoading}
              />
            </div>

            <div className="flex flex-col gap-3">
              <Button type="submit" className="w-full" disabled={isResetLoading}>
                {isResetLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin ml-2" />
                    جاري الإرسال...
                  </>
                ) : (
                  'إرسال الرابط'
                )}
              </Button>
              
              <button
                type="button"
                onClick={() => {
                  setIsForgotPasswordOpen(false);
                  setResetEmail('');
                }}
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center justify-center gap-1"
                disabled={isResetLoading}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>العودة لتسجيل الدخول</span>
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Login;
