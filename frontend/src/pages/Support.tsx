import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useComplaints, IssueType, getIssueTypeLabel } from '@/contexts/ComplaintsContext';
import { useToast } from '@/hooks/use-toast';
import { LifeBuoy, Send, ArrowRight, MessageCircle, Clock, CheckCircle2, Headset } from 'lucide-react';

const supportFormSchema = z.object({
  issueType: z.enum(['fraud', 'technical', 'suggestion', 'other'], {
    required_error: 'يرجى اختيار نوع المشكلة',
  }),
  subject: z
    .string()
    .trim()
    .min(5, { message: 'العنوان يجب أن يكون 5 أحرف على الأقل' })
    .max(100, { message: 'العنوان يجب أن يكون أقل من 100 حرف' }),
  message: z
    .string()
    .trim()
    .min(20, { message: 'التفاصيل يجب أن تكون 20 حرفاً على الأقل' })
    .max(1000, { message: 'التفاصيل يجب أن تكون أقل من 1000 حرف' }),
});

type SupportFormValues = z.infer<typeof supportFormSchema>;

const issueTypes: { value: IssueType; label: string }[] = [
  { value: 'fraud', label: 'بلاغ عن احتيال' },
  { value: 'technical', label: 'مشكلة تقنية' },
  { value: 'suggestion', label: 'اقتراح' },
  { value: 'other', label: 'أخرى' },
];

const Support = () => {
  const { currentUser, isAuthenticated } = useAuth();
  const { complaints, addComplaint, loadComplaints } = useComplaints();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(true);

  const form = useForm<SupportFormValues>({
    resolver: zodResolver(supportFormSchema),
    defaultValues: {
      issueType: undefined,
      subject: '',
      message: '',
    },
  });

  if (!isAuthenticated || !currentUser) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <LifeBuoy className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-4">يجب تسجيل الدخول أولاً</h1>
          <p className="text-muted-foreground mb-6">
            سجّل دخولك للوصول إلى مركز المساعدة وإرسال الشكاوى
          </p>
          <Button asChild>
            <Link to="/login">تسجيل الدخول</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const onSubmit = async (data: SupportFormValues) => {
    setIsSubmitting(true);

    try {
      await addComplaint({
        userId: currentUser.id,
        username: currentUser.username,
        issueType: data.issueType,
        subject: data.subject,
        message: data.message,
      });

      toast({
        title: 'تم استلام طلبك',
        description: 'تم استلام طلبك وسنرد عليك قريباً',
      });

      form.reset();
      setShowForm(false);
      await loadComplaints();
    } catch {
      toast({
        title: 'حدث خطأ',
        description: 'فشل إرسال الشكوى. حاول مرة أخرى.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-DZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // User's complaints (not admin)
  const myComplaints = complaints.filter(c => c.userId === currentUser.id);

  return (
    <Layout>
      <div className="flex flex-col" dir="rtl">
        <div className="container py-6 md:py-8 max-w-2xl flex-1 pb-32 md:pb-8">
          {/* Back to Profile */}
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة للملف الشخصي</span>
          </Link>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <LifeBuoy className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">مركز المساعدة</h1>
            <p className="text-muted-foreground">
              نحن هنا لمساعدتك. أرسل لنا استفسارك أو شكواك وسنرد عليك في أقرب وقت.
            </p>
          </div>

          {/* Form Card */}
          {showForm ? (
            <Card className="shadow-soft border-primary/10">
              <CardHeader>
                <CardTitle className="text-lg text-right">إرسال شكوى أو استفسار</CardTitle>
                <CardDescription className="text-right">
                  املأ النموذج التالي وسيتواصل معك فريق الدعم
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
                    {/* Issue Type */}
                    <FormField
                      control={form.control}
                      name="issueType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-right block">نوع المشكلة</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="h-12 text-right">
                                <SelectValue placeholder="اختر نوع المشكلة" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {issueTypes.map(type => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Subject */}
                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-right block">العنوان</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="ملخص قصير للمشكلة"
                              className="h-12 text-right"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Message */}
                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-right block">التفاصيل</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="اشرح المشكلة بالتفصيل..."
                              className="min-h-[120px] resize-none text-right"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Desktop Submit Button */}
                    <Button
                      type="submit"
                      className="w-full gap-2 h-12 hidden md:flex"
                      disabled={isSubmitting}
                    >
                      <Send className="h-4 w-4" />
                      {isSubmitting ? 'جاري الإرسال...' : 'إرسال الشكوى'}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center">
              <Button
                onClick={() => setShowForm(true)}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                إرسال شكوى جديدة
              </Button>
            </div>
          )}

          {/* My Complaints List */}
          {myComplaints.length > 0 && (
            <div className="mt-8 space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                شكاواي السابقة
              </h2>

              {myComplaints.map(complaint => (
                <Card
                  key={complaint.id}
                  className={`shadow-sm border transition-colors ${
                    complaint.adminReply
                      ? 'border-green-200 bg-green-50/30 dark:border-green-900 dark:bg-green-950/20'
                      : 'border-border'
                  }`}
                >
                  <CardContent className="p-4 space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm truncate">{complaint.subject}</h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge
                            variant={complaint.issueType === 'fraud' ? 'destructive' : 'outline'}
                            className="text-xs"
                          >
                            {getIssueTypeLabel(complaint.issueType)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(complaint.date)}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant={complaint.status === 'pending' ? 'secondary' : 'default'}
                        className="shrink-0 gap-1"
                      >
                        {complaint.status === 'pending' ? (
                          <>
                            <Clock className="h-3 w-3" />
                            بانتظار الرد
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            تم الرد
                          </>
                        )}
                      </Badge>
                    </div>

                    {/* My Message */}
                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <p className="text-sm leading-relaxed">{complaint.message}</p>
                    </div>

                    {/* Admin Reply */}
                    {complaint.adminReply && (
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                        <div className="flex items-center gap-2 mb-2">
                          <Headset className="h-4 w-4 text-primary" />
                          <span className="text-xs font-semibold text-primary">رد فريق الدعم</span>
                        </div>
                        <p className="text-sm leading-relaxed">{complaint.adminReply}</p>
                      </div>
                    )}

                    {/* Pending message */}
                    {!complaint.adminReply && complaint.status === 'pending' && (
                      <p className="text-xs text-muted-foreground text-center py-1">
                        سيتم الرد على شكواك قريباً...
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Mobile Sticky Submit Button */}
        {showForm && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-sm border-t border-border z-50 md:hidden safe-area-bottom">
            <Button
              type="button"
              className="w-full gap-2 h-12"
              disabled={isSubmitting}
              onClick={form.handleSubmit(onSubmit)}
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? 'جاري الإرسال...' : 'إرسال الشكوى'}
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Support;
