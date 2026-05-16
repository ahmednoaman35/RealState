import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Home, Upload, ImagePlus, X, Link2 } from 'lucide-react';
import { propertyService } from '@/services/propertyService';
import { PropertyType, PropertyTypeLabels, CreatePropertyRequest, Property, PropertyStatus } from '@/types';
import { resolvePropertyImageUrl } from '@/lib/mediaUrl';
import toast from 'react-hot-toast';

const propertySchema = z.object({
  title: z.string().min(10, 'العنوان يجب أن يكون 10 أحرف على الأقل'),
  description: z.string().min(50, 'الوصف يجب أن يكون 50 حرف على الأقل'),
  price: z.number().min(1, 'السعر مطلوب'),
  location: z.string().min(3, 'الموقع مطلوب'),
  city: z.string().min(2, 'المدينة مطلوبة'),
  state: z.string().min(2, 'المحافظة مطلوبة'),
  zipCode: z.string().min(5, 'الرمز البريدي مطلوب'),
  address: z.string().min(10, 'العنوان مطلوب'),
  propertyType: z.nativeEnum(PropertyType),
  bedrooms: z.number().min(0, 'عدد غرف النوم مطلوب'),
  bathrooms: z.number().min(0, 'عدد الحمامات مطلوب'),
  squareFeet: z.number().min(1, 'المساحة مطلوبة'),
  yearBuilt: z.number().min(1900, 'سنة البناء غير صالحة'),
  hasParking: z.boolean(),
  hasGarden: z.boolean(),
  hasPool: z.boolean(),
});

type PropertyForm = z.infer<typeof propertySchema>;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export default function EditPropertyPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [pageLoading, setPageLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [dragDepth, setDragDepth] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusSnapshot, setStatusSnapshot] = useState<PropertyStatus>(PropertyStatus.Available);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PropertyForm>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      hasParking: false,
      hasGarden: false,
      hasPool: false,
      propertyType: PropertyType.Apartment,
      yearBuilt: new Date().getFullYear(),
      zipCode: '',
      title: '',
      description: '',
      price: 0,
      location: '',
      city: '',
      state: '',
      address: '',
      bedrooms: 0,
      bathrooms: 0,
      squareFeet: 0,
    },
  });

  useEffect(() => {
    if (!id) {
      navigate('/my-properties', { replace: true });
      return;
    }
    let cancelled = false;
    const load = async () => {
      setPageLoading(true);
      try {
        const p: Property = await propertyService.getById(id);
        if (cancelled) return;
        setStatusSnapshot(p.status);
        reset({
          title: p.title,
          description: p.description,
          price: p.price,
          location: p.location,
          city: p.city,
          state: p.state,
          zipCode: p.zipCode && p.zipCode.length >= 5 ? p.zipCode : '11835',
          address: p.address,
          propertyType: p.propertyType,
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          squareFeet: p.squareFeet,
          yearBuilt: p.yearBuilt,
          hasParking: p.hasParking,
          hasGarden: p.hasGarden,
          hasPool: p.hasPool,
        });
        const imgs = (p.images ?? []).map((src) => resolvePropertyImageUrl(src));
        setImageUrls(imgs.length ? imgs : []);
      } catch {
        if (!cancelled) {
          toast.error('تعذّر تحميل العقار');
          navigate('/my-properties', { replace: true });
        }
      } finally {
        if (!cancelled) setPageLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [id, navigate, reset]);

  const handleImageUrlChange = (index: number, value: string) => {
    setImageUrls((prev) => {
      const newUrls = [...prev];
      newUrls[index] = value;
      return newUrls;
    });
  };

  const addImageUrl = () => {
    setImageUrls((prev) => [...prev, '']);
  };

  const removeImageUrl = (index: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const processImageFiles = async (files: File[]) => {
    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      toast.error('يرجى إسقاط أو اختيار ملفات صور فقط (مثل PNG أو JPG)');
      return;
    }
    const oversized = imageFiles.filter((f) => f.size > MAX_IMAGE_BYTES);
    if (oversized.length > 0) {
      toast.error('حجم كل صورة يجب ألا يتجاوز ٥ ميجابايت');
      return;
    }
    try {
      const dataUrls = await Promise.all(imageFiles.map(readFileAsDataUrl));
      setImageUrls((prev) => {
        const kept = prev.filter((u) => u.trim() !== '');
        return [...kept, ...dataUrls];
      });
      toast.success(`تمت إضافة ${dataUrls.length} صورة`);
    } catch {
      toast.error('تعذّر قراءة أحد الملفات');
    }
  };

  const onImageDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragDepth(0);
    void processImageFiles(Array.from(e.dataTransfer.files));
  };

  const onImageDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragDepth((d) => d + 1);
  };

  const onImageDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragDepth((d) => Math.max(0, d - 1));
  };

  const onImageDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (list?.length) void processImageFiles(Array.from(list));
    e.target.value = '';
  };

  const onSubmit = async (data: PropertyForm) => {
    const resolvedImages = imageUrls.filter((url) => url.trim() !== '');

    setIsLoading(true);
    try {
      const propertyData: CreatePropertyRequest = {
        ...data,
        imageUrls: resolvedImages.length > 0 ? resolvedImages : undefined,
      };

      await propertyService.update(id!, propertyData, statusSnapshot);
      toast.success('تم تحديث العقار بنجاح');
      navigate('/my-properties');
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setIsLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block h-14 w-14 animate-spin rounded-full border-4 border-gold-600 border-t-transparent" />
          <p className="mt-4 text-gray-600">جاري تحميل بيانات العقار...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="card p-6 mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-gold-100 rounded-lg">
                <Home className="w-6 h-6 text-gold-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">تعديل العقار</h1>
                <p className="text-gray-600">حدّث بيانات إعلانك والصور ثم احفظ التغييرات</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-4">المعلومات الأساسية</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    عنوان العقار *
                  </label>
                  <input
                    type="text"
                    {...register('title')}
                    className="input-field"
                    placeholder="شقة فاخرة في قلب المدينة"
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الوصف *
                  </label>
                  <textarea
                    {...register('description')}
                    className="input-field"
                    rows={5}
                    placeholder="وصف تفصيلي للعقار..."
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      نوع العقار *
                    </label>
                    <select
                      {...register('propertyType', { valueAsNumber: true })}
                      className="input-field"
                    >
                      {Object.entries(PropertyTypeLabels).map(([value, label]) => (
                        <option key={value} value={Number(value)}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      السعر (جنيه) *
                    </label>
                    <input
                      type="number"
                      {...register('price', { valueAsNumber: true })}
                      className="input-field"
                      placeholder="5000000"
                    />
                    {errors.price && (
                      <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-4">الموقع</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المدينة *
                  </label>
                  <input
                    type="text"
                    {...register('city')}
                    className="input-field"
                    placeholder="القاهرة"
                  />
                  {errors.city && (
                    <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المحافظة *
                  </label>
                  <input
                    type="text"
                    {...register('state')}
                    className="input-field"
                    placeholder="محافظة القاهرة"
                  />
                  {errors.state && (
                    <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المنطقة *
                  </label>
                  <input
                    type="text"
                    {...register('location')}
                    className="input-field"
                    placeholder="التجمع الخامس"
                  />
                  {errors.location && (
                    <p className="text-red-500 text-sm mt-1">{errors.location.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الرمز البريدي *
                  </label>
                  <input
                    type="text"
                    {...register('zipCode')}
                    className="input-field"
                    placeholder="11835"
                  />
                  {errors.zipCode && (
                    <p className="text-red-500 text-sm mt-1">{errors.zipCode.message}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    العنوان بالتفصيل *
                  </label>
                  <input
                    type="text"
                    {...register('address')}
                    className="input-field"
                    placeholder="شارع 90، التجمع الخامس"
                  />
                  {errors.address && (
                    <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Property Details */}
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-4">تفاصيل العقار</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    غرف النوم *
                  </label>
                  <input
                    type="number"
                    {...register('bedrooms', { valueAsNumber: true })}
                    className="input-field"
                    placeholder="3"
                    min="0"
                  />
                  {errors.bedrooms && (
                    <p className="text-red-500 text-sm mt-1">{errors.bedrooms.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الحمامات *
                  </label>
                  <input
                    type="number"
                    {...register('bathrooms', { valueAsNumber: true })}
                    className="input-field"
                    placeholder="2"
                    min="0"
                  />
                  {errors.bathrooms && (
                    <p className="text-red-500 text-sm mt-1">{errors.bathrooms.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المساحة (م²) *
                  </label>
                  <input
                    type="number"
                    {...register('squareFeet', { valueAsNumber: true })}
                    className="input-field"
                    placeholder="180"
                  />
                  {errors.squareFeet && (
                    <p className="text-red-500 text-sm mt-1">{errors.squareFeet.message}</p>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  سنة البناء *
                </label>
                <input
                  type="number"
                  {...register('yearBuilt', { valueAsNumber: true })}
                  className="input-field"
                  placeholder="2020"
                  min="1900"
                  max={new Date().getFullYear()}
                />
                {errors.yearBuilt && (
                  <p className="text-red-500 text-sm mt-1">{errors.yearBuilt.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  المرافق المتوفرة
                </label>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('hasParking')}
                      className="w-5 h-5 text-gold-600 rounded"
                    />
                    <span>موقف سيارات</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('hasGarden')}
                      className="w-5 h-5 text-gold-600 rounded"
                    />
                    <span>حديقة</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('hasPool')}
                      className="w-5 h-5 text-gold-600 rounded"
                    />
                    <span>مسبح</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-2">الصور</h2>
              <p className="text-sm text-gray-500 mb-4">
                اسحب الصور وأفلتها هنا، أو اضغط لاختيارها من الجهاز. يمكنك أيضاً إضافة روابط مباشرة.
              </p>

              <div
                role="presentation"
                onDragEnter={onImageDragEnter}
                onDragLeave={onImageDragLeave}
                onDragOver={onImageDragOver}
                onDrop={onImageDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragDepth > 0
                    ? 'border-gold-500 bg-gold-50 ring-2 ring-gold-200'
                    : 'border-gray-300 bg-gray-50/80 hover:border-gold-400 hover:bg-gold-50/40'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  aria-label="اختيار صور من الجهاز"
                  onChange={onFileInputChange}
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="pointer-events-none flex flex-col items-center gap-2">
                  <div className="rounded-full bg-gold-100 p-3">
                    <ImagePlus className="h-8 w-8 text-gold-600" aria-hidden />
                  </div>
                  <p className="text-base font-medium text-gray-800">
                    اسحب الصور هنا أو اضغط للاختيار
                  </p>
                  <p className="text-sm text-gray-500">
                    عدة ملفات دفعة واحدة — بحد أقصى ٥ ميجابايت لكل صورة
                  </p>
                </div>
              </div>

              {imageUrls.some((u) => u.trim() !== '') && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {imageUrls.map((url, index) =>
                    url.trim() ? (
                      <div
                        key={`thumb-${index}`}
                        className="group relative h-28 w-36 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
                      >
                        <img
                          src={url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImageUrl(index);
                          }}
                          className="absolute end-2 top-2 rounded-full bg-black/60 p-1 text-white shadow-sm hover:bg-black/80 md:opacity-0 md:group-hover:opacity-100"
                          aria-label="حذف الصورة"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : null
                  )}
                </div>
              )}

              <div className="mt-4 space-y-3">
                {imageUrls.map((url, index) =>
                  !url.trim() ? (
                    <div key={`url-row-${index}`} className="flex flex-wrap items-center gap-2">
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => handleImageUrlChange(index, e.target.value)}
                        className="input-field min-w-[200px] flex-1"
                        placeholder="https://example.com/image.jpg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImageUrl(index)}
                        className="shrink-0 rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-200"
                      >
                        حذف
                      </button>
                    </div>
                  ) : null
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="btn-outline inline-flex items-center gap-2"
                >
                  <Upload className="h-5 w-5" />
                  اختيار من الجهاز
                </button>
                <button
                  type="button"
                  onClick={addImageUrl}
                  className="btn-outline inline-flex items-center gap-2"
                >
                  <Link2 className="h-5 w-5" />
                  إضافة رابط صورة
                </button>
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                {isLoading ? 'جاري الحفظ...' : 'حفظ التعديلات'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/my-properties')}
                className="btn-secondary"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
