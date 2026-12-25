import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Send } from 'lucide-react';
import { inquiryService } from '@/services/inquiryService';
import toast from 'react-hot-toast';

const inquirySchema = z.object({
  message: z.string().trim().min(20, 'الرسالة يجب أن تكون 20 حرفاً على الأقل'),
  contactEmail: z.string().email('بريد إلكتروني غير صالح'),
  contactPhone: z.string().trim().min(10, 'رقم الهاتف غير صالح'),
  preferredContactDate: z.string().min(1, 'يرجى اختيار تاريخ للتواصل'),
});

type InquiryForm = z.infer<typeof inquirySchema>;

interface ContactOwnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyId: string;
  defaultEmail?: string;
  /** يفتح نفس النموذج لطلب معاينة برسالة جاهزة */
  isViewing?: boolean;
}

const VIEWING_MESSAGE = 'أرغب في تحديد موعد لمعاينة هذا العقار.';

function toDatetimeLocalMin(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export default function ContactOwnerModal({
  isOpen,
  onClose,
  propertyId,
  defaultEmail = '',
  isViewing = false,
}: ContactOwnerModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryForm>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      message: '',
      contactEmail: defaultEmail,
      contactPhone: '',
      preferredContactDate: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        message: isViewing ? VIEWING_MESSAGE : '',
        contactEmail: defaultEmail,
        contactPhone: '',
        preferredContactDate: '',
      });
    }
  }, [isOpen, defaultEmail, isViewing, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const onSubmit = async (data: InquiryForm) => {
    try {
      await inquiryService.create({
        propertyId,
        message: data.message,
        contactEmail: data.contactEmail.trim(),
        contactPhone: data.contactPhone,
        preferredContactDate: new Date(data.preferredContactDate).toISOString(),
      });
      toast.success(isViewing ? 'تم إرسال طلب المعاينة بنجاح' : 'تم إرسال طلب التواصل بنجاح');
      onClose();
    } catch {
      // Error handled by API interceptor
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-owner-title"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 id="contact-owner-title" className="text-2xl font-bold">
            {isViewing ? 'جدولة معاينة' : 'تواصل مع المالك'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="inquiry-message" className="block text-sm font-medium text-stone-700 mb-2">
              الرسالة
            </label>
            <textarea
              id="inquiry-message"
              {...register('message')}
              className="input-field"
              rows={4}
              placeholder="اكتب رسالتك للمالك..."
            />
            {errors.message && (
              <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="inquiry-email" className="block text-sm font-medium text-stone-700 mb-2">
              البريد الإلكتروني
            </label>
            <input
              id="inquiry-email"
              type="email"
              {...register('contactEmail')}
              className="input-field"
              placeholder="example@email.com"
              dir="ltr"
            />
            {errors.contactEmail && (
              <p className="text-red-500 text-sm mt-1">{errors.contactEmail.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="inquiry-phone" className="block text-sm font-medium text-stone-700 mb-2">
              رقم الهاتف
            </label>
            <input
              id="inquiry-phone"
              type="tel"
              {...register('contactPhone')}
              className="input-field"
              placeholder="01xxxxxxxxx"
              dir="ltr"
            />
            {errors.contactPhone && (
              <p className="text-red-500 text-sm mt-1">{errors.contactPhone.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="inquiry-date"
              className="block text-sm font-medium text-stone-700 mb-2"
            >
              {isViewing ? 'الموعد المفضل للمعاينة' : 'الموعد المفضل للتواصل'}
            </label>
            <input
              id="inquiry-date"
              type="datetime-local"
              {...register('preferredContactDate')}
              className="input-field"
              min={toDatetimeLocalMin()}
            />
            {errors.preferredContactDate && (
              <p className="text-red-500 text-sm mt-1">{errors.preferredContactDate.message}</p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 btn-outline">
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'جاري الإرسال...' : 'إرسال'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}