import { useState, useRef, useEffect, ChangeEvent } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Product } from '@/data/mockData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImagePlus, X, Save, Video, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  fetchCategoriesApi,
  fetchCitiesApi,
  fetchProductApi,
  updateProductApi,
  type ApiCategory,
  type ApiCity,
} from '@/services/productsService';
import { mapApiProduct } from '@/contexts/ProductsContext';
import { extractErrorMessage } from '@/lib/api';

interface EditProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
  onSave: (updatedProduct: Product) => void;
}

interface ExistingImage {
  id: number;
  url: string;
}

const EditProductDialog = ({ open, onOpenChange, product, onSave }: EditProductDialogProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [cities, setCities] = useState<ApiCity[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [title, setTitle] = useState(product.title);
  const [price, setPrice] = useState(product.price.toString());
  const [description, setDescription] = useState(product.description);
  const [categoryId, setCategoryId] = useState(String(product.categoryId ?? ''));
  const [cityId, setCityId] = useState(String(product.cityId ?? ''));
  const [location, setLocation] = useState(product.location);
  const [district, setDistrict] = useState(product.district || '');
  const [contactPhone, setContactPhone] = useState(product.contactPhone || '');

  // Images
  const [existingImages, setExistingImages] = useState<ExistingImage[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);

  // Video
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(product.videoUrl || null);
  const [hadExistingVideo, setHadExistingVideo] = useState(Boolean(product.videoUrl));

  useEffect(() => {
    fetchCategoriesApi().then(setCategories).catch(() => {});
    fetchCitiesApi().then(setCities).catch(() => {});
  }, []);

  // Fetch raw API product to get image objects with IDs
  useEffect(() => {
    if (open && product.id) {
      fetchProductApi(product.id)
        .then((raw) => {
          setExistingImages(
            (raw.images ?? []).map((img: any) =>
              typeof img === 'string' ? { id: 0, url: img } : { id: img.id, url: img.url },
            ),
          );
          if (raw.videoUrl) {
            setVideoPreview(raw.videoUrl);
            setHadExistingVideo(true);
          }
        })
        .catch(() => {});
    }
  }, [open, product.id]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const arr = Array.from(files);
      setNewImageFiles((prev) => [...prev, ...arr].slice(0, 5));
      setNewImagePreviews((prev) => [...prev, ...arr.map((f) => URL.createObjectURL(f))].slice(0, 5));
    }
  };

  const handleRemoveExisting = (index: number) => {
    const removed = existingImages[index];
    if (removed?.id) setRemovedImageIds((prev) => [...prev, removed.id]);
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveNew = (index: number) => {
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index));
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      toast({ title: 'خطأ', description: 'حجم الفيديو يجب أن لا يتجاوز 20 ميجابايت', variant: 'destructive' });
      return;
    }
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      if (video.duration > 15) {
        toast({ title: 'خطأ', description: 'مدة الفيديو يجب أن لا تتجاوز 15 ثانية', variant: 'destructive' });
        return;
      }
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
    };
    video.src = URL.createObjectURL(file);
  };

  const removeVideo = () => {
    setVideoFile(null);
    setVideoPreview(null);
  };

  const totalImages = existingImages.length + newImagePreviews.length;

  const handleSave = async () => {
    if (!title.trim() || !price || !description.trim()) {
      toast({ title: 'خطأ', description: 'يرجى ملء جميع الحقول المطلوبة', variant: 'destructive' });
      return;
    }
    if (totalImages === 0 && newImageFiles.length === 0) {
      toast({ title: 'خطأ', description: 'يرجى إضافة صورة واحدة على الأقل', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('price', price);
      if (categoryId) fd.append('category_id', categoryId);
      if (cityId) fd.append('city_id', cityId);
      fd.append('location', location);
      if (district.trim()) fd.append('district', district.trim());
      fd.append('contact_phone', contactPhone.trim());

      // New images
      newImageFiles.forEach((file) => fd.append('new_images[]', file));
      // Removed images
      removedImageIds.forEach((id) => fd.append('remove_image_ids[]', String(id)));
      // Video
      if (videoFile) {
        fd.append('video', videoFile);
      } else if (hadExistingVideo && !videoPreview) {
        fd.append('remove_video', '1');
      }

      const updatedRaw = await updateProductApi(product.id, fd);
      const updatedProduct = mapApiProduct(updatedRaw);
      onSave(updatedProduct);
      toast({ title: 'تم التحديث', description: 'تم تحديث بيانات المنتج بنجاح' });
      onOpenChange(false);
    } catch (err) {
      toast({ title: 'خطأ', description: extractErrorMessage(err), variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">تعديل المنتج</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* الصور */}
          <div className="space-y-3">
            <Label>صور المنتج (حتى 5 صور)</Label>
            <div className="grid grid-cols-4 gap-3">
              {/* Existing images */}
              {existingImages.map((image, index) => (
                <div key={`ex-${image.id}`} className="relative aspect-square rounded-lg overflow-hidden group">
                  <img src={image.url} alt={`صورة ${index + 1}`} className="h-full w-full object-cover" />
                  <button
                    onClick={() => handleRemoveExisting(index)}
                    className="absolute top-1 right-1 p-1 bg-destructive rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3 text-destructive-foreground" />
                  </button>
                </div>
              ))}
              {/* New image previews */}
              {newImagePreviews.map((preview, index) => (
                <div key={`new-${index}`} className="relative aspect-square rounded-lg overflow-hidden group">
                  <img src={preview} alt={`صورة جديدة ${index + 1}`} className="h-full w-full object-cover" />
                  <button
                    onClick={() => handleRemoveNew(index)}
                    className="absolute top-1 right-1 p-1 bg-destructive rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3 text-destructive-foreground" />
                  </button>
                </div>
              ))}
              {totalImages < 5 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary transition-colors flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary"
                >
                  <ImagePlus className="h-6 w-6" />
                  <span className="text-xs">إضافة</span>
                </button>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
          </div>

          {/* الفيديو */}
          <div className="space-y-2">
            <Label>فيديو قصير (15 ثانية) - اختياري</Label>
            {videoPreview ? (
              <div className="relative w-40 h-24 rounded-lg overflow-hidden border border-border bg-muted">
                <video src={videoPreview} className="w-full h-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Video className="h-8 w-8 text-white" />
                </div>
                <button
                  type="button"
                  onClick={removeVideo}
                  className="absolute top-1 left-1 p-1 rounded-full bg-destructive text-destructive-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="w-40 h-24 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary"
              >
                <Video className="h-6 w-6" />
                <span className="text-xs">إضافة فيديو</span>
              </button>
            )}
            <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
          </div>

          {/* العنوان */}
          <div className="space-y-2">
            <Label htmlFor="edit-title">عنوان المنتج</Label>
            <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="أدخل عنوان المنتج" />
          </div>

          {/* السعر */}
          <div className="space-y-2">
            <Label htmlFor="edit-price">السعر (د.ج)</Label>
            <Input id="edit-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="أدخل السعر" min="0" />
          </div>

          {/* الفئة */}
          <div className="space-y-2">
            <Label>الفئة</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الفئة" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* الولاية */}
          <div className="space-y-2">
            <Label>الولاية</Label>
            <Select
              value={cityId}
              onValueChange={(v) => {
                setCityId(v);
                const city = cities.find((c) => String(c.id) === v);
                if (city) setLocation(city.name);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر الولاية" />
              </SelectTrigger>
              <SelectContent>
                {cities.map((city) => (
                  <SelectItem key={city.id} value={String(city.id)}>{city.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* البلدية */}
          <div className="space-y-2">
            <Label htmlFor="edit-district">البلدية / المنطقة (اختياري)</Label>
            <Input id="edit-district" value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="مثال: بلدية الدار البيضاء..." />
          </div>

          {/* رقم الهاتف */}
          <div className="space-y-2">
            <Label htmlFor="edit-contactPhone">رقم الهاتف (اختياري)</Label>
            <Input id="edit-contactPhone" type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="05XXXXXXXX" dir="ltr" className="text-left" />
          </div>

          {/* الوصف */}
          <div className="space-y-2">
            <Label htmlFor="edit-description">وصف المنتج</Label>
            <Textarea id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="أدخل وصف تفصيلي للمنتج" rows={4} />
          </div>

          {/* زر الحفظ */}
          <Button onClick={handleSave} className="w-full gap-2" size="lg" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            {isSubmitting ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditProductDialog;
