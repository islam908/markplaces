import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { usePlatformSettings, formatPledgeText } from '@/contexts/PlatformSettingsContext';
import { Product } from '@/data/mockData';
import { ImagePlus, X, ArrowRight, Video, Ruler, ChevronsUpDown, Check, Loader2, Eye, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getCommByWilayaSlug } from '@/data/algerianLocations';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';
import {
  fetchCategoriesApi,
  fetchCitiesApi,
  fetchProductApi,
  createProductApi,
  updateProductApi as updateProductApiCall,
  fetchUploadLimitsApi,
  type ApiCategory,
  type ApiCity,
  type UploadLimits,
} from '@/services/productsService';
import { mapApiProduct } from '@/contexts/ProductsContext';
import { extractErrorMessage, extractValidationErrors } from '@/lib/api';

// ─── Upload tracking types ──────────────────────────────────

interface ImageUploadItem {
  id: string;
  file: File;
  preview: string;
  progress: number; // 0-100
  status: 'ready' | 'error';
  error?: string;
}

interface VideoUploadItem {
  file: File;
  preview: string;
  progress: number;
  status: 'ready' | 'error';
  error?: string;
}

let uploadIdCounter = 0;
function genUploadId() {
  return `upload-${Date.now()}-${++uploadIdCounter}`;
}

/** Max total upload size (images + video) in bytes — 35 MB to stay safely under PHP 40MB post_max_size */
const MAX_TOTAL_UPLOAD_BYTES = 35 * 1024 * 1024;

/** Calculate total size of files for upload */
function calcTotalUploadSize(images: ImageUploadItem[], video: VideoUploadItem | null): number {
  let total = 0;
  for (const img of images) {
    if (img.status === 'ready') total += img.file.size;
  }
  if (video?.status === 'ready') total += video.file.size;
  return total;
}

// ─── Component ──────────────────────────────────────────────

const AddProduct = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const { settings } = usePlatformSettings();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  // Edit mode detection
  const editProductId = searchParams.get('edit');
  const isEditMode = Boolean(editProductId);

  // API lookups
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [cities, setCities] = useState<ApiCity[]>([]);
  const [uploadLimits, setUploadLimits] = useState<UploadLimits | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    categorySlug: '',
    description: '',
    price: '',
    city: '',
    location: '',
    district: '',
    length: '',
    width: '',
    height: '',
    contactPhone: '',
  });

  // ─── Upload state with progress tracking ──────────────────
  const [imageUploads, setImageUploads] = useState<ImageUploadItem[]>([]);
  /** Existing images from API — { id, url } pairs for edit mode */
  const [existingImages, setExistingImages] = useState<{ id: number; url: string }[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);
  const [videoUpload, setVideoUpload] = useState<VideoUploadItem | null>(null);
  const [hadExistingVideo, setHadExistingVideo] = useState(false);
  const [existingVideoUrl, setExistingVideoUrl] = useState<string | null>(null);

  const [showOathModal, setShowOathModal] = useState(false);
  const [oathAccepted, setOathAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ─── Preview modal state ──────────────────────────────────
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewType, setPreviewType] = useState<'image' | 'video'>('image');
  const [previewSrc, setPreviewSrc] = useState('');

  // ─── Field-level validation errors ────────────────────────
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // City/Neighborhood cascade state
  const [cityOpen, setCityOpen] = useState(false);
  const [districtOpen, setDistrictOpen] = useState(false);
  const [neighborhoods, setNeighborhoods] = useState<string[]>([]);
  const [customDistrict, setCustomDistrict] = useState(false);

  // ─── Derived: are uploads still in progress? ──────────────
  // Files are added instantly as 'ready' — no local upload tracking needed

  // ─── Upload progress during actual submission ─────────────
  const [uploadProgress, setUploadProgress] = useState(0);

  // Load categories & cities & upload limits from API
  useEffect(() => {
    fetchCategoriesApi().then(setCategories).catch(() => {});
    fetchCitiesApi().then(setCities).catch(() => {});
    fetchUploadLimitsApi().then(setUploadLimits).catch(() => {});
  }, []);

  // Pre-fill form data when editing
  useEffect(() => {
    if (isEditMode && editProductId) {
      fetchProductApi(editProductId)
        .then((raw) => {
          const p = mapApiProduct(raw);
          const editCitySlug = raw.citySlug || cities.find(c => c.id === raw.cityId)?.slug || '';
          setFormData({
            title: p.title,
            category: String(raw.categoryId ?? ''),
            categorySlug: p.category,
            description: p.description || '',
            price: p.price.toString(),
            city: String(raw.cityId ?? ''),
            location: p.location,
            district: p.district || '',
            length: p.dimensions?.length?.toString() || '',
            width: p.dimensions?.width?.toString() || '',
            height: p.dimensions?.height?.toString() || '',
            contactPhone: (raw as any).contactPhone || '',
          });
          if (editCitySlug) {
            const nb = getCommByWilayaSlug(editCitySlug);
            setNeighborhoods(nb);
            if (p.district && nb.length > 0 && !nb.includes(p.district)) {
              setCustomDistrict(true);
            }
          }
          setExistingImages(
            (raw.images ?? []).map((img: any) =>
              typeof img === 'string'
                ? { id: 0, url: img }
                : { id: img.id, url: img.url },
            ),
          );
          if (p.videoUrl) {
            setExistingVideoUrl(p.videoUrl);
            setHadExistingVideo(true);
          }
        })
        .catch(() => {
          toast({ title: 'خطأ', description: 'تعذر تحميل بيانات المنتج', variant: 'destructive' });
        });
    }
  }, [isEditMode, editProductId]);

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">يجب تسجيل الدخول أولاً</h1>
          <Button asChild>
            <Link to="/login">تسجيل الدخول</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error when user types
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const clearFieldError = (name: string) => {
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // ─── Image upload with progress ───────────────────────────

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const maxKb = uploadLimits?.productImage?.maxSizeKb ?? 10240;
    const allowedTypes = uploadLimits?.productImage?.allowedTypes ?? ['jpeg', 'png', 'webp', 'gif'];
    const maxImages = uploadLimits?.productImage?.maxFiles ?? 10;
    const maxSlots = maxImages - existingImages.length - imageUploads.length;

    if (maxSlots <= 0) {
      toast({ title: 'تنبيه', description: `وصلت للحد الأقصى من الصور (${maxImages} صور)`, variant: 'destructive' });
      return;
    }

    const filesToProcess = Array.from(files).slice(0, maxSlots);
    clearFieldError('images');

    const newItems: ImageUploadItem[] = [];

    for (const file of filesToProcess) {
      // Validate type — match extension or MIME subtype against allowed list
      const fileExt = file.name.split('.').pop()?.toLowerCase() ?? '';
      const fileMimeSub = file.type.split('/')[1]?.toLowerCase() ?? '';
      const isImageType = file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'heif', 'avif'].includes(fileExt);

      if (!isImageType && allowedTypes.length > 0 && !allowedTypes.some(t => {
        const tLower = t.toLowerCase();
        return tLower === file.type || tLower === fileExt || tLower === fileMimeSub
          || file.type === `image/${tLower}` || (tLower === 'jpg' && (fileMimeSub === 'jpeg' || fileExt === 'jpg'));
      })) {
        toast({
          title: 'نوع ملف غير مدعوم',
          description: `الصورة "${file.name}" من نوع غير مدعوم. الأنواع المسموحة: ${allowedTypes.join(', ')}`,
          variant: 'destructive',
        });
        continue;
      }
      // Validate individual size
      if (file.size > maxKb * 1024) {
        toast({
          title: 'حجم الصورة كبير جداً',
          description: `حجم الصورة "${file.name}" (${(file.size / 1024 / 1024).toFixed(1)} MB) يتجاوز الحد الأقصى المسموح (${uploadLimits?.productImage?.maxSizeHuman ?? '10 MB'})`,
          variant: 'destructive',
        });
        continue;
      }

      const id = genUploadId();
      const preview = URL.createObjectURL(file);

      newItems.push({
        id,
        file,
        preview,
        progress: 100,
        status: 'ready',
      });
    }

    if (newItems.length > 0) {
      setImageUploads((prev) => [...prev, ...newItems]);

      // Check total upload size
      setImageUploads((prev) => {
        const totalSize = calcTotalUploadSize(prev, videoUpload);
        if (totalSize > MAX_TOTAL_UPLOAD_BYTES) {
          toast({
            title: 'الحجم الإجمالي كبير جداً',
            description: `الحجم الإجمالي للملفات (${(totalSize / 1024 / 1024).toFixed(1)} MB) يتجاوز الحد المسموح (${(MAX_TOTAL_UPLOAD_BYTES / 1024 / 1024).toFixed(0)} MB). يرجى تقليل عدد أو حجم الصور.`,
            variant: 'destructive',
          });
        }
        return prev;
      });
    }

    e.target.value = '';
  };

  const removeImage = (id: string) => {
    setImageUploads((prev) => {
      const item = prev.find((img) => img.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return prev.filter((img) => img.id !== id);
    });
  };

  const removeExistingImage = (index: number) => {
    const removed = existingImages[index];
    if (removed && removed.id) {
      setRemovedImageIds((prev) => [...prev, removed.id]);
    }
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  // ─── Video upload ─────────────────────────────────────────

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxKb = uploadLimits?.productVideo?.maxSizeKb ?? 20480;
    const maxDuration = uploadLimits?.productVideo?.maxDuration ?? 15;
    const allowedTypes = uploadLimits?.productVideo?.allowedTypes ?? ['mp4', 'mov', 'webm'];

    // Validate type — accept any video/* or known extensions
    const videoExt = file.name.split('.').pop()?.toLowerCase() ?? '';
    const isVideoType = file.type.startsWith('video/') || ['mp4', 'mov', 'webm', 'm4v', '3gp', 'mpeg'].includes(videoExt);

    if (!isVideoType) {
      toast({
        title: 'نوع ملف غير مدعوم',
        description: `الفيديو من نوع غير مدعوم. الأنواع المسموحة: ${allowedTypes.join(', ')}`,
        variant: 'destructive',
      });
      return;
    }

    if (file.size > maxKb * 1024) {
      toast({
        title: 'حجم الفيديو كبير جداً',
        description: `حجم الفيديو (${(file.size / 1024 / 1024).toFixed(1)} MB) يتجاوز الحد الأقصى المسموح (${uploadLimits?.productVideo?.maxSizeHuman ?? '20 MB'})`,
        variant: 'destructive',
      });
      return;
    }

    // Check duration via metadata (best effort — some browsers can't determine it)
    const video = document.createElement('video');
    video.preload = 'metadata';

    const durationCheckTimeout = setTimeout(() => {
      // If metadata doesn't load in 3s, accept the file anyway (server validates duration)
      URL.revokeObjectURL(video.src);
      const preview = URL.createObjectURL(file);
      setVideoUpload({ file, preview, progress: 100, status: 'ready' });
      setExistingVideoUrl(null);
    }, 3000);

    video.onloadedmetadata = () => {
      clearTimeout(durationCheckTimeout);
      URL.revokeObjectURL(video.src);
      if (video.duration && isFinite(video.duration) && video.duration > maxDuration) {
        toast({
          title: 'مدة الفيديو طويلة',
          description: `مدة الفيديو (${Math.round(video.duration)} ثانية) تتجاوز الحد الأقصى المسموح (${maxDuration} ثانية)`,
          variant: 'destructive',
        });
        return;
      }

      const preview = URL.createObjectURL(file);
      setVideoUpload({ file, preview, progress: 100, status: 'ready' });
      setExistingVideoUrl(null);

      // Check total size
      const totalSize = calcTotalUploadSize(imageUploads, { file, preview, progress: 100, status: 'ready' });
      if (totalSize > MAX_TOTAL_UPLOAD_BYTES) {
        toast({
          title: 'الحجم الإجمالي كبير جداً',
          description: `الحجم الإجمالي للملفات (${(totalSize / 1024 / 1024).toFixed(1)} MB) يتجاوز الحد المسموح (${(MAX_TOTAL_UPLOAD_BYTES / 1024 / 1024).toFixed(0)} MB). يرجى تقليل حجم الصور أو الفيديو.`,
          variant: 'destructive',
        });
      }
    };

    video.onerror = () => {
      clearTimeout(durationCheckTimeout);
      URL.revokeObjectURL(video.src);
      // Accept anyway — server will validate
      const preview = URL.createObjectURL(file);
      setVideoUpload({ file, preview, progress: 100, status: 'ready' });
      setExistingVideoUrl(null);
    };

    video.src = URL.createObjectURL(file);
    e.target.value = '';
  };

  const removeVideo = () => {
    if (videoUpload) {
      URL.revokeObjectURL(videoUpload.preview);
    }
    setVideoUpload(null);
    setExistingVideoUrl(null);
  };

  // ─── Preview handlers ────────────────────────────────────

  const openPreview = (src: string, type: 'image' | 'video') => {
    setPreviewSrc(src);
    setPreviewType(type);
    setPreviewOpen(true);
  };

  // ─── Field-level validation ───────────────────────────────

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = 'عنوان الإعلان مطلوب';
    } else if (formData.title.trim().length < 3) {
      errors.title = 'عنوان الإعلان يجب أن يكون 3 أحرف على الأقل';
    } else if (formData.title.trim().length > 255) {
      errors.title = 'عنوان الإعلان يجب ألا يتجاوز 255 حرف';
    }

    if (!formData.category) {
      errors.category = 'يرجى اختيار تصنيف للمنتج';
    }

    if (!formData.description.trim()) {
      errors.description = 'وصف المنتج مطلوب';
    } else if (formData.description.trim().length < 10) {
      errors.description = 'وصف المنتج يجب أن يكون 10 أحرف على الأقل';
    } else if (formData.description.trim().length > 5000) {
      errors.description = 'وصف المنتج يجب ألا يتجاوز 5000 حرف';
    }

    if (!formData.price) {
      errors.price = 'السعر مطلوب';
    } else if (isNaN(Number(formData.price))) {
      errors.price = 'السعر يجب أن يكون رقمًا صحيحًا';
    } else if (Number(formData.price) < 0) {
      errors.price = 'السعر يجب أن يكون صفر أو أكبر';
    }

    if (!formData.city) {
      errors.city = 'يرجى اختيار الولاية';
    }

    if (!formData.location.trim()) {
      // Auto-fix: set location to the selected city name
      const selectedCity = cities.find((c) => String(c.id) === formData.city);
      if (selectedCity) {
        setFormData((prev) => ({ ...prev, location: selectedCity.name }));
      } else if (formData.city) {
        // City is selected but location is empty — set it to city ID as fallback
        errors.location = 'الموقع مطلوب - يرجى إعادة اختيار الولاية';
      }
    }

    if (!formData.district.trim()) {
      errors.district = 'يرجى اختيار أو إدخال البلدية';
    }

    // Dimension validation — if provided, must be valid numbers
    if (formData.length && (isNaN(Number(formData.length)) || Number(formData.length) < 0)) {
      errors.length = 'الطول يجب أن يكون رقمًا صحيحًا';
    }
    if (formData.width && (isNaN(Number(formData.width)) || Number(formData.width) < 0)) {
      errors.width = 'العرض يجب أن يكون رقمًا صحيحًا';
    }
    if (formData.height && (isNaN(Number(formData.height)) || Number(formData.height) < 0)) {
      errors.height = 'الارتفاع يجب أن يكون رقمًا صحيحًا';
    }

    const totalImages = existingImages.length + imageUploads.filter(i => i.status === 'ready').length;
    if (!isEditMode && totalImages === 0) {
      errors.images = 'يرجى إضافة صورة واحدة على الأقل للمنتج';
    }
    if (isEditMode && totalImages === 0) {
      errors.images = 'يجب أن يحتوي الإعلان على صورة واحدة على الأقل';
    }
    if (totalImages > 10) {
      errors.images = 'الحد الأقصى 10 صور';
    }

    // Validate total upload size
    const totalSize = calcTotalUploadSize(imageUploads, videoUpload);
    if (totalSize > MAX_TOTAL_UPLOAD_BYTES) {
      errors.images = `الحجم الإجمالي للملفات (${(totalSize / 1024 / 1024).toFixed(1)} MB) كبير جداً. يرجى تقليل عدد أو حجم الملفات.`;
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      const errorCount = Object.keys(errors).length;
      toast({
        title: `يوجد ${errorCount} ${errorCount > 1 ? 'أخطاء' : 'خطأ'} في النموذج`,
        description: Object.values(errors).join('، '),
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setShowOathModal(true);
  };

  const handlePublish = async () => {
    if (!oathAccepted) return;
    if (!currentUser) return;

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      const fd = new FormData();
      fd.append('title', formData.title.trim());
      fd.append('description', formData.description.trim());
      fd.append('price', formData.price);
      fd.append('category_id', formData.category);
      fd.append('city_id', formData.city);

      // Ensure location is always set
      const locationValue = formData.location.trim() || cities.find(c => String(c.id) === formData.city)?.name || '';
      fd.append('location', locationValue);

      if (formData.district.trim()) fd.append('district', formData.district.trim());
      if (isEditMode) {
        fd.append('contact_phone', formData.contactPhone.trim());
      } else if (formData.contactPhone.trim()) {
        fd.append('contact_phone', formData.contactPhone.trim());
      }
      if (formData.length && Number(formData.length) > 0) fd.append('dimension_length', formData.length);
      if (formData.width && Number(formData.width) > 0) fd.append('dimension_width', formData.width);
      if (formData.height && Number(formData.height) > 0) fd.append('dimension_height', formData.height);

      if (isEditMode && editProductId) {
        imageUploads
          .filter((img) => img.status === 'ready')
          .forEach((img) => fd.append('new_images[]', img.file));
        removedImageIds.forEach((imgId) => fd.append('remove_image_ids[]', String(imgId)));
        if (videoUpload?.file) {
          fd.append('video', videoUpload.file);
        } else if (hadExistingVideo && !existingVideoUrl && !videoUpload) {
          fd.append('remove_video', '1');
        }

        await updateProductApiCall(editProductId, fd, (pct) => setUploadProgress(pct));
        toast({
          title: 'تم تحديث الإعلان بنجاح',
          description: 'تم حفظ التعديلات على إعلانك',
        });
      } else {
        const readyImages = imageUploads.filter((img) => img.status === 'ready');
        if (readyImages.length === 0) {
          toast({
            title: 'خطأ',
            description: 'يرجى إضافة صورة واحدة على الأقل للمنتج',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }
        readyImages.forEach((img) => fd.append('images[]', img.file));
        if (videoUpload?.file) {
          fd.append('video', videoUpload.file);
        }

        await createProductApi(fd, (pct) => setUploadProgress(pct));
        toast({
          title: 'تم نشر الإعلان بنجاح',
          description: 'يمكنك مشاهدة إعلانك في صفحة إعلاناتي',
        });
      }

      setShowOathModal(false);
      navigate('/profile');
    } catch (err) {
      // Map backend validation errors (422) to form fields
      const backendErrors = extractValidationErrors(err);
      if (backendErrors) {
        const fieldMap: Record<string, string> = {
          title: 'title',
          description: 'description',
          price: 'price',
          category_id: 'category',
          city_id: 'city',
          location: 'city',
          district: 'district',
          dimension_length: 'length',
          dimension_width: 'width',
          dimension_height: 'height',
          contact_phone: 'contactPhone',
          images: 'images',
          new_images: 'images',
          video: 'video',
        };

        const mappedErrors: Record<string, string> = {};
        for (const [backendField, messages] of Object.entries(backendErrors)) {
          const baseField = backendField.split('.')[0];
          const frontendField = fieldMap[baseField] || baseField;
          if (Array.isArray(messages) && messages.length > 0 && !mappedErrors[frontendField]) {
            mappedErrors[frontendField] = messages[0];
          }
        }
        setFieldErrors(mappedErrors);
        setShowOathModal(false);

        const errorMessages = Object.values(mappedErrors);
        toast({
          title: `يوجد ${errorMessages.length} ${errorMessages.length > 1 ? 'أخطاء' : 'خطأ'} في البيانات`,
          description: errorMessages.join('، '),
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'فشل في نشر الإعلان',
          description: extractErrorMessage(err),
          variant: 'destructive',
        });
      }
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  // ─── Render helpers ───────────────────────────────────────

  const FieldError = ({ name }: { name: string }) => {
    if (!fieldErrors[name]) return null;
    return (
      <p className="text-xs text-destructive flex items-center gap-1 mt-1">
        <AlertCircle className="h-3 w-3 shrink-0" />
        {fieldErrors[name]}
      </p>
    );
  };

  return (
    <Layout>
      <div className="container max-w-2xl py-8">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة للرئيسية</span>
        </Link>

        <Card className="shadow-soft border-primary/10">
          <CardHeader>
            <CardTitle className="text-2xl">
              {isEditMode ? 'تعديل الإعلان' : 'إضافة إعلان جديد'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ─── Images Upload with Progress ─────────────── */}
              <div className="space-y-2">
                <Label className={fieldErrors.images ? 'text-destructive' : ''}>
                  صور المنتج (حتى {uploadLimits?.productImage?.maxFiles ?? 10} صور) *
                  {uploadLimits && (
                    <span className="text-xs text-muted-foreground mr-2">
                      — أقصى حجم للصورة {uploadLimits.productImage.maxSizeHuman}
                    </span>
                  )}
                </Label>

                {/* Upload status summary */}
                {imageUploads.length > 0 && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-3 w-3 text-green-600" />
                    <span className="text-green-600">
                      {imageUploads.filter(i => i.status === 'ready').length} صور جاهزة للرفع
                      {' '}({(calcTotalUploadSize(imageUploads, videoUpload) / 1024 / 1024).toFixed(1)} MB إجمالي)
                    </span>
                  </div>
                )}

                <div className="flex gap-3 flex-wrap">
                  {/* Existing images (edit mode) */}
                  {existingImages.map((image, index) => (
                    <div
                      key={`existing-${image.id || index}`}
                      className="relative w-24 h-24 rounded-lg overflow-hidden border border-border group cursor-pointer"
                      onClick={() => openPreview(image.url, 'image')}
                    >
                      <img
                        src={image.url}
                        alt={`صورة ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                        <Eye className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeExistingImage(index); }}
                        className="absolute top-1 left-1 p-1 rounded-full bg-destructive text-destructive-foreground z-10"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <div className="absolute bottom-0 inset-x-0 bg-green-600/80 text-white text-[10px] text-center py-0.5">
                        <CheckCircle2 className="h-2.5 w-2.5 inline mr-0.5" />
                        محفوظة
                      </div>
                    </div>
                  ))}

                  {/* New image uploads */}
                  {imageUploads.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        'relative w-24 h-24 rounded-lg overflow-hidden border group cursor-pointer',
                        item.status === 'error' ? 'border-destructive' : 'border-border',
                      )}
                      onClick={() => item.status === 'ready' && openPreview(item.preview, 'image')}
                    >
                      <img
                        src={item.preview}
                        alt="صورة جديدة"
                        className="w-full h-full object-cover"
                      />

                      {/* Ready overlay */}
                      {item.status === 'ready' && (
                        <>
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                            <Eye className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <div className="absolute bottom-0 inset-x-0 bg-green-600/80 text-white text-[10px] text-center py-0.5">
                            <CheckCircle2 className="h-2.5 w-2.5 inline mr-0.5" />
                            جاهزة
                          </div>
                        </>
                      )}

                      {/* Error overlay */}
                      {item.status === 'error' && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/20">
                          <AlertCircle className="h-5 w-5 text-destructive" />
                          <span className="text-destructive text-[10px] mt-0.5">فشل</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeImage(item.id); }}
                        className="absolute top-1 left-1 p-1 rounded-full bg-destructive text-destructive-foreground z-10"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}

                  {(existingImages.length + imageUploads.length) < (uploadLimits?.productImage?.maxFiles ?? 10) && (
                    <label className="w-24 h-24 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary">
                      <ImagePlus className="h-6 w-6" />
                      <span className="text-xs">إضافة</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                <FieldError name="images" />
              </div>

              {/* ─── Video Upload with Progress ──────────────── */}
              <div className="space-y-2">
                <Label>
                  فيديو قصير ({uploadLimits?.productVideo?.maxDuration ?? 15} ثانية) - اختياري
                  {uploadLimits && (
                    <span className="text-xs text-muted-foreground mr-2">
                      — أقصى حجم {uploadLimits.productVideo.maxSizeHuman}
                    </span>
                  )}
                </Label>

                {/* Video status */}
                {videoUpload && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {videoUpload.status === 'ready' ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                        <span className="text-green-600">الفيديو جاهز للرفع ({(videoUpload.file.size / 1024 / 1024).toFixed(1)} MB)</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3 w-3 text-destructive" />
                        <span className="text-destructive">فشل في تحميل الفيديو</span>
                      </>
                    )}
                  </div>
                )}

                {existingVideoUrl ? (
                  <div
                    className="relative w-40 h-24 rounded-lg overflow-hidden border border-border bg-muted group cursor-pointer"
                    onClick={() => openPreview(existingVideoUrl, 'video')}
                  >
                    <video src={existingVideoUrl} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/50 transition-colors">
                      <Video className="h-8 w-8 text-white" />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeVideo(); }}
                      className="absolute top-1 left-1 p-1 rounded-full bg-destructive text-destructive-foreground z-10"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    <div className="absolute bottom-0 inset-x-0 bg-green-600/80 text-white text-[10px] text-center py-0.5">
                      <CheckCircle2 className="h-2.5 w-2.5 inline mr-0.5" />
                      محفوظ
                    </div>
                  </div>
                ) : videoUpload ? (
                  <div
                    className={cn(
                      'relative w-40 h-24 rounded-lg overflow-hidden border bg-muted group',
                      videoUpload.status === 'error' ? 'border-destructive' : 'border-border',
                      videoUpload.status === 'ready' && 'cursor-pointer',
                    )}
                    onClick={() => videoUpload.status === 'ready' && openPreview(videoUpload.preview, 'video')}
                  >
                    <video src={videoUpload.preview} className="w-full h-full object-cover" />

                    {videoUpload.status === 'ready' && (
                      <>
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/50 transition-colors">
                          <Video className="h-8 w-8 text-white group-hover:hidden" />
                          <Eye className="h-6 w-6 text-white hidden group-hover:block" />
                        </div>
                        <div className="absolute bottom-0 inset-x-0 bg-green-600/80 text-white text-[10px] text-center py-0.5">
                          <CheckCircle2 className="h-2.5 w-2.5 inline mr-0.5" />
                          جاهز
                        </div>
                      </>
                    )}

                    {videoUpload.status === 'error' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/20">
                        <AlertCircle className="h-6 w-6 text-destructive" />
                        <span className="text-destructive text-xs mt-1">فشل</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeVideo(); }}
                      className="absolute top-1 left-1 p-1 rounded-full bg-destructive text-destructive-foreground z-10"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <label className="w-40 h-24 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary">
                    <Video className="h-6 w-6" />
                    <span className="text-xs">إضافة فيديو</span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className={fieldErrors.title ? 'text-destructive' : ''}>عنوان الإعلان *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="مثال: كنبة جلد طبيعي بحالة ممتازة"
                  required
                  className={fieldErrors.title ? 'border-destructive focus-visible:ring-destructive' : ''}
                />
                <FieldError name="title" />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category" className={fieldErrors.category ? 'text-destructive' : ''}>التصنيف *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => {
                    const cat = categories.find((c) => String(c.id) === value);
                    setFormData((prev) => ({
                      ...prev,
                      category: value,
                      categorySlug: cat?.slug ?? '',
                    }));
                    clearFieldError('category');
                  }}
                >
                  <SelectTrigger className={fieldErrors.category ? 'border-destructive' : ''}>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError name="category" />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className={fieldErrors.description ? 'text-destructive' : ''}>الوصف *</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="اكتب وصفاً تفصيلياً للمنتج..."
                  rows={4}
                  className={fieldErrors.description ? 'border-destructive focus-visible:ring-destructive' : ''}
                />
                <FieldError name="description" />
              </div>

              {/* Price */}
              <div className="space-y-2">
                <Label htmlFor="price" className={fieldErrors.price ? 'text-destructive' : ''}>السعر (د.ج) *</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  required
                  dir="ltr"
                  className={cn('text-left', fieldErrors.price && 'border-destructive focus-visible:ring-destructive')}
                />
                <FieldError name="price" />
              </div>

              {/* Contact Phone (optional) */}
              <div className="space-y-2">
                <Label htmlFor="contactPhone">رقم الهاتف (اختياري)</Label>
                <Input
                  id="contactPhone"
                  name="contactPhone"
                  type="tel"
                  value={formData.contactPhone}
                  onChange={handleInputChange}
                  placeholder="05XXXXXXXX"
                  dir="ltr"
                  className={cn('text-left', fieldErrors.contactPhone && 'border-destructive focus-visible:ring-destructive')}
                />
                <FieldError name="contactPhone" />
              </div>

              {/* Location - City Select (searchable combobox) */}
              <div className="space-y-2">
                <Label className={fieldErrors.city ? 'text-destructive' : ''}>الولاية *</Label>
                <Popover open={cityOpen} onOpenChange={setCityOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={cityOpen}
                      className={cn('w-full justify-between font-normal', fieldErrors.city && 'border-destructive')}
                    >
                      {formData.city
                        ? cities.find((c) => String(c.id) === formData.city)?.name ?? 'اختر الولاية'
                        : 'اختر الولاية'}
                      <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="ابحث عن مدينة..." />
                      <CommandList>
                        <CommandEmpty>لم يتم العثور على مدينة</CommandEmpty>
                        <CommandGroup>
                          {cities.map((city) => (
                            <CommandItem
                              key={city.id}
                              value={city.name}
                              onSelect={() => {
                                const newCityId = String(city.id);
                                const nb = getCommByWilayaSlug(city.slug);
                                setNeighborhoods(nb);
                                setCustomDistrict(false);
                                setFormData((prev) => ({
                                  ...prev,
                                  city: newCityId,
                                  location: city.name,
                                  district: '',
                                }));
                                setCityOpen(false);
                                clearFieldError('city');
                                clearFieldError('district');
                              }}
                            >
                              <Check
                                className={cn(
                                  'ml-2 h-4 w-4',
                                  formData.city === String(city.id) ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                              {city.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FieldError name="city" />
              </div>

              {/* District / Neighborhood Select */}
              <div className="space-y-2">
                <Label className={fieldErrors.district ? 'text-destructive' : ''}>البلدية *</Label>
                {!formData.city ? (
                  <Button
                    variant="outline"
                    className="w-full justify-between font-normal text-muted-foreground cursor-not-allowed"
                    disabled
                  >
                    اختر الولاية أولاً
                    <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                ) : neighborhoods.length > 0 && !customDistrict ? (
                  <>
                    <Popover open={districtOpen} onOpenChange={setDistrictOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={districtOpen}
                          className="w-full justify-between font-normal"
                        >
                          {formData.district || 'اختر البلدية'}
                          <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="ابحث عن حي..." />
                          <CommandList>
                            <CommandEmpty>لم يتم العثور على حي</CommandEmpty>
                            <CommandGroup>
                              {neighborhoods.map((nb) => (
                                <CommandItem
                                  key={nb}
                                  value={nb}
                                  onSelect={() => {
                                    setFormData((prev) => ({ ...prev, district: nb }));
                                    setDistrictOpen(false);
                                    clearFieldError('district');
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      'ml-2 h-4 w-4',
                                      formData.district === nb ? 'opacity-100' : 'opacity-0'
                                    )}
                                  />
                                  {nb}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                            <CommandGroup>
                              <CommandItem
                                value="__custom__"
                                onSelect={() => {
                                  setCustomDistrict(true);
                                  setFormData((prev) => ({ ...prev, district: '' }));
                                  setDistrictOpen(false);
                                }}
                                className="text-muted-foreground"
                              >
                                أخرى (إدخال يدوي)
                              </CommandItem>
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Input
                      id="district"
                      name="district"
                      value={formData.district}
                      onChange={handleInputChange}
                      placeholder="أدخل اسم البلدية..."
                      className={fieldErrors.district ? 'border-destructive focus-visible:ring-destructive' : ''}
                    />
                    {neighborhoods.length > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-xs text-muted-foreground"
                        onClick={() => {
                          setCustomDistrict(false);
                          setFormData((prev) => ({ ...prev, district: '' }));
                        }}
                      >
                        العودة لقائمة الأحياء
                      </Button>
                    )}
                  </div>
                )}
                <FieldError name="district" />
              </div>

              {/* Submit Button */}
              <div className="space-y-2">
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                >
                  {isEditMode ? 'حفظ التعديلات' : 'نشر الإعلان'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* ─── Preview Modal ───────────────────────────────────── */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl p-2 sm:p-4">
          <DialogHeader className="sr-only">
            <DialogTitle>معاينة {previewType === 'image' ? 'الصورة' : 'الفيديو'}</DialogTitle>
          </DialogHeader>
          {previewType === 'image' ? (
            <img
              src={previewSrc}
              alt="معاينة الصورة"
              className="w-full max-h-[80vh] object-contain rounded-lg"
            />
          ) : (
            <video
              src={previewSrc}
              controls
              autoPlay
              className="w-full max-h-[80vh] rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Oath Modal */}
      <Dialog open={showOathModal} onOpenChange={setShowOathModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">إقرار وتعهد</DialogTitle>
            <DialogDescription>
              يرجى قراءة التعهد التالي والموافقة عليه قبل نشر الإعلان
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="p-4 rounded-lg bg-muted/50 border border-border text-sm leading-relaxed whitespace-pre-line">
              <p className="font-semibold mb-2">بسم الله الرحمن الرحيم</p>
              {formatPledgeText(settings.pledgeText)}
            </div>

            <div className="flex items-center gap-3 mt-4">
              <Checkbox
                id="oath"
                checked={oathAccepted}
                onCheckedChange={(checked) => setOathAccepted(checked === true)}
              />
              <Label htmlFor="oath" className="text-sm cursor-pointer">
                أوافق وأتعهد بما ذُكر أعلاه
              </Label>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowOathModal(false)}
              disabled={isSubmitting}
            >
              إلغاء
            </Button>
            <Button
              onClick={handlePublish}
              disabled={!oathAccepted || isSubmitting}
            >
              {isSubmitting 
                ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {uploadProgress > 0 && uploadProgress < 100
                      ? `جاري الرفع ${uploadProgress}%`
                      : (isEditMode ? 'جاري الحفظ...' : 'جاري النشر...')}
                  </span>
                )
                : (isEditMode ? 'حفظ التعديلات' : 'نشر الإعلان')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default AddProduct;
