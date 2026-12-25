import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import {
  Bath,
  Bed,
  Calendar,
  Car,
  ChevronLeft,
  MapPin,
  Maximize,
  MessageCircle,
  Send,
  Share2,
  Star,
  Trees,
  Waves,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { propertyService } from '@/services/propertyService';
import { reviewService } from '@/services/reviewService';
import { whatsappService } from '@/services/whatsappService';
import { Property, PropertyStatus, PropertyStatusLabels, PropertyTypeLabels, Review } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { formatNumber, formatPrice } from '@/lib/format';
import { getPropertyOwnerDisplay } from '@/lib/propertyDisplay';
import { setPageTitle } from '@/components/PageEffects';
import ContactOwnerModal from '@/components/ContactOwnerModal';
import FavoriteButton from '@/components/FavoriteButton';
import PropertyGallery from '@/components/PropertyGallery';

function Stars({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${value} من 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={clsx('h-4 w-4', star <= Math.round(value) ? 'fill-current text-yellow-500' : 'text-stone-300')}
        />
      ))}
    </span>
  );
}

function DetailsSkeleton() {
  return (
    <div className="container mx-auto grid gap-8 px-4 py-8 lg:grid-cols-3" role="status" aria-label="جاري التحميل">
      <div className="space-y-6 lg:col-span-2">
        <div className="skeleton aspect-[4/3] w-full rounded-2xl md:aspect-[16/10]" />
        <div className="skeleton h-9 w-2/3" />
        <div className="skeleton h-5 w-1/3" />
        <div className="skeleton h-40 w-full rounded-2xl" />
      </div>
      <div className="skeleton h-80 rounded-2xl" />
    </div>
  );
}

export default function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated, user } = useAuthStore();

  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [contactForm, setContactForm] = useState<'closed' | 'contact' | 'viewing'>('closed');
  const [whatsAppLink, setWhatsAppLink] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    try {
      const data = await reviewService.getPropertyReviews(id!);
      setReviews(data.data);
    } catch {
      // Error handled by API interceptor
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setProperty(null);
    setReviews([]);
    setWhatsAppLink(null);

    propertyService
      .getById(id)
      .then((data) => {
        if (cancelled) return;
        setProperty(data);
        setPageTitle(data.title);
      })
      .catch(() => {
        if (!cancelled) navigate('/properties', { replace: true });
      });
    whatsappService
      .getPropertyLink(id)
      .then((link) => {
        if (!cancelled) setWhatsAppLink(link);
      })
      .catch(() => {
        // Error handled by API interceptor
      });
    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, [id, navigate, loadReviews]);

  const requireLogin = () => {
    if (isAuthenticated) return true;
    toast.error('يجب تسجيل الدخول أولاً');
    navigate('/login', { state: { from: pathname } });
    return false;
  };

  const openContactForm = (form: 'contact' | 'viewing') => {
    if (requireLogin()) setContactForm(form);
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: property?.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success('تم نسخ رابط العقار');
    } catch (error) {
      // Closing the share menu is not a failure
      if ((error as DOMException)?.name !== 'AbortError') toast.error('تعذّر نسخ الرابط');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireLogin()) return;

    if (comment.trim().length < 10) {
      toast.error('التعليق يجب أن يكون 10 أحرف على الأقل');
      return;
    }

    setIsSubmittingReview(true);
    try {
      await reviewService.create({ propertyId: id!, rating, comment: comment.trim() });
      toast.success('تم إضافة التقييم بنجاح');
      setComment('');
      setRating(5);
      void loadReviews();
      setProperty(await propertyService.getById(id!));
    } catch {
      // Error handled by API interceptor
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (!property) return <DetailsSkeleton />;

  const available = property.status === PropertyStatus.Available;
  const specs = [
    { icon: Bed, label: 'غرف النوم', value: property.bedrooms, hidden: !property.bedrooms },
    { icon: Bath, label: 'الحمامات', value: property.bathrooms, hidden: !property.bathrooms },
    { icon: Maximize, label: 'المساحة', value: `${formatNumber(property.squareFeet)} م²` },
    { icon: Calendar, label: 'سنة البناء', value: property.yearBuilt },
  ].filter((s) => !s.hidden);
  const amenities = [
    { icon: Car, label: 'موقف سيارات', on: property.hasParking },
    { icon: Trees, label: 'حديقة', on: property.hasGarden },
    { icon: Waves, label: 'مسبح', on: property.hasPool },
  ].filter((a) => a.on);

  return (
    <div>
      <div className="container mx-auto px-4 py-8">
        <nav aria-label="مسار الصفحة" className="mb-4 flex items-center gap-1 text-sm text-stone-600">
          <Link to="/properties" className="rounded hover:text-gold-700 hover:underline">
            العقارات
          </Link>
          <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate">{property.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="min-w-0 space-y-8 lg:col-span-2">
            <PropertyGallery key={property.id} images={property.images} title={property.title}>
              <div className="absolute left-3 top-3 flex gap-2">
                <FavoriteButton propertyId={property.id} />
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="مشاركة العقار"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-stone-700 shadow transition-colors hover:bg-white hover:text-gold-700"
                >
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
            </PropertyGallery>

            <header>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span
                  className={clsx(
                    'rounded-full px-3 py-1',
                    available ? 'bg-green-100 text-green-800' : 'bg-stone-200 text-stone-800'
                  )}
                >
                  {PropertyStatusLabels[property.status]}
                </span>
                <span className="rounded-full bg-gold-100 px-3 py-1 text-gold-800">
                  {PropertyTypeLabels[property.propertyType]}
                </span>
              </div>
              <h1 className="break-words text-2xl font-bold leading-snug text-stone-900 md:text-3xl">{property.title}</h1>
              <p className="mt-2 flex items-start gap-2 text-stone-600">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" />
                <span className="min-w-0 break-words">
                  {property.address}، {property.city}
                </span>
              </p>
              <p className="mt-4 text-3xl font-bold text-gold-700 lg:hidden">{formatPrice(property.price)}</p>
            </header>

            <dl className="card grid grid-cols-2 gap-5 p-6 md:flex md:justify-between">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon className="h-6 w-6 shrink-0 text-gold-700" aria-hidden />
                  <div>
                    <dt className="text-sm text-stone-600">{label}</dt>
                    <dd className="font-bold text-stone-900">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <section>
              <h2 className="mb-3 text-xl font-bold">الوصف</h2>
              <p className="whitespace-pre-line break-words leading-loose text-stone-700">{property.description}</p>
            </section>

            {amenities.length > 0 && (
              <section>
                <h2 className="mb-3 text-xl font-bold">المرافق</h2>
                <ul className="flex flex-wrap gap-3">
                  {amenities.map(({ icon: Icon, label }) => (
                    <li key={label} className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5">
                      <Icon className="h-5 w-5 text-gold-700" aria-hidden />
                      {label}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold">التقييمات</h2>
                {property.totalReviews > 0 && (
                  <span className="flex items-center gap-2 text-stone-600">
                    <Stars value={property.averageRating} />
                    <span className="font-bold text-stone-900">{property.averageRating.toFixed(1)}</span>
                    ({property.totalReviews})
                  </span>
                )}
              </div>

              {reviews.length > 0 ? (
                <ul className="card divide-y divide-stone-200 px-6">
                  {reviews.map((review) => (
                    <li key={review.id} className="py-5">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="font-bold">{review.userName || 'مستخدم'}</span>
                          <Stars value={review.rating} />
                        </div>
                        <span className="text-sm text-stone-500">
                          {format(new Date(review.createdAt), 'dd MMMM yyyy', { locale: ar })}
                        </span>
                      </div>
                      <p className="whitespace-pre-line break-words text-stone-700">{review.comment}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-stone-600">لا توجد تقييمات لهذا العقار بعد.</p>
              )}

              {isAuthenticated ? (
                <form onSubmit={handleSubmitReview} className="card mt-6 p-6">
                  <h3 className="mb-3 font-bold">أضف تقييمك</h3>
                  <div className="mb-3 flex items-center gap-1" role="radiogroup" aria-label="التقييم">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={star === rating}
                        aria-label={`${star} من 5`}
                        onClick={() => setRating(star)}
                        className="rounded p-1"
                      >
                        <Star
                          className={clsx('h-7 w-7', star <= rating ? 'fill-current text-yellow-500' : 'text-stone-300')}
                        />
                      </button>
                    ))}
                  </div>
                  <label htmlFor="review-comment" className="sr-only">
                    تعليقك
                  </label>
                  <textarea
                    id="review-comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="input-field mb-3"
                    rows={3}
                    maxLength={1000}
                    placeholder="اكتب رأيك في العقار..."
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="btn-primary flex items-center gap-2 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {isSubmittingReview ? 'جاري الإرسال...' : 'إرسال التقييم'}
                  </button>
                </form>
              ) : (
                <p className="mt-4 text-stone-600">
                  <Link to="/login" state={{ from: pathname }} className="font-semibold text-gold-700 hover:underline">
                    سجّل الدخول
                  </Link>{' '}
                  لإضافة تقييمك.
                </p>
              )}
            </section>
          </div>

          <aside>
            <div className="card p-6 lg:sticky lg:top-24">
              <p className="mb-5 hidden text-3xl font-bold text-gold-700 lg:block">{formatPrice(property.price)}</p>

              <div className="space-y-3">
                {whatsAppLink && (
                  <a href={whatsAppLink} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                    <MessageCircle className="h-5 w-5" />
                    تواصل عبر واتساب
                  </a>
                )}
                <button type="button" onClick={() => openContactForm('contact')} className="btn-primary w-full">
                  تواصل مع المالك
                </button>
                <button type="button" onClick={() => openContactForm('viewing')} className="btn-outline w-full">
                  جدولة معاينة
                </button>
              </div>

              <dl className="mt-6 space-y-3 border-t border-stone-200 pt-5">
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-600">المالك</dt>
                  <dd className="font-semibold">{getPropertyOwnerDisplay(property) || 'غير متوفر'}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-600">تاريخ الإضافة</dt>
                  <dd className="font-semibold">
                    {format(new Date(property.createdAt), 'dd MMMM yyyy', { locale: ar })}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </div>

      {/* On phones the contact card is far below, so its main actions stay in reach */}
      <div className="sticky bottom-0 z-40 border-t border-stone-200 bg-white p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] lg:hidden">
        <div className="container mx-auto flex gap-3">
          {whatsAppLink && (
            <a href={whatsAppLink} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1 !px-3">
              <MessageCircle className="h-5 w-5" />
              واتساب
            </a>
          )}
          <button type="button" onClick={() => openContactForm('contact')} className="btn-primary flex-1 !px-3">
            تواصل مع المالك
          </button>
        </div>
      </div>

      <ContactOwnerModal
        isOpen={contactForm !== 'closed'}
        isViewing={contactForm === 'viewing'}
        onClose={() => setContactForm('closed')}
        propertyId={property.id}
        defaultEmail={user?.email ?? ''}
      />
    </div>
  );
}
