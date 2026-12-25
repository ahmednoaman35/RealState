import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Bed,
  Bath,
  Maximize,
  Calendar,
  Heart,
  Star,
  Send,
  CheckCircle,
  XCircle,
  MessageCircle,
} from 'lucide-react';
import { propertyService } from '@/services/propertyService';
import { favoriteService } from '@/services/favoriteService';
import { reviewService } from '@/services/reviewService';
import { whatsappService } from '@/services/whatsappService';
import { Property, Review, PropertyTypeLabels, PropertyStatusLabels } from '@/types';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { resolvePropertyImageUrl } from '@/lib/mediaUrl';
import { getPropertyOwnerDisplay } from '@/lib/propertyDisplay';
import ContactOwnerModal from '@/components/ContactOwnerModal';

export default function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [contactForm, setContactForm] = useState<'closed' | 'contact' | 'viewing'>('closed');
  const [whatsAppLink, setWhatsAppLink] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadPropertyDetails();
      loadReviews();
      checkIfFavorite();
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setWhatsAppLink(null);
    whatsappService
      .getPropertyLink(id)
      .then((link) => {
        if (!cancelled) setWhatsAppLink(link);
      })
      .catch(() => {
        // Error handled by API interceptor
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const loadPropertyDetails = async () => {
    try {
      const data = await propertyService.getById(id!);
      setProperty(data);
    } catch (error) {
      navigate('/properties');
    } finally {
      setIsLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const data = await reviewService.getPropertyReviews(id!);
      setReviews(data.data);
    } catch (error) {
      // Error handled
    }
  };

  const checkIfFavorite = async () => {
    if (!isAuthenticated) return;
    try {
      const isFav = await favoriteService.isFavorite(id!);
      setIsFavorite(isFav);
    } catch (error) {
      // Error handled
    }
  };

  const handleFavoriteToggle = async () => {
    if (!isAuthenticated) {
      toast.error('يجب تسجيل الدخول أولاً');
      navigate('/login');
      return;
    }

    try {
      if (isFavorite) {
        await favoriteService.removeFromFavorites(id!);
        setIsFavorite(false);
        toast.success('تمت الإزالة من المفضلة');
      } else {
        await favoriteService.addToFavorites(id!);
        setIsFavorite(true);
        toast.success('تمت الإضافة للمفضلة');
      }
    } catch (error) {
      // Error handled
    }
  };

  const openContactForm = (form: 'contact' | 'viewing') => {
    if (!isAuthenticated) {
      toast.error('يجب تسجيل الدخول أولاً');
      navigate('/login');
      return;
    }
    setContactForm(form);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('يجب تسجيل الدخول أولاً');
      navigate('/login');
      return;
    }

    if (comment.trim().length < 10) {
      toast.error('التعليق يجب أن يكون 10 أحرف على الأقل');
      return;
    }

    setIsSubmittingReview(true);
    try {
      await reviewService.create({
        propertyId: id!,
        rating,
        comment,
      });
      toast.success('تم إضافة التقييم بنجاح');
      setComment('');
      setRating(5);
      loadReviews();
      loadPropertyDetails();
    } catch (error) {
      // Error handled
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gold-600 border-t-transparent"></div>
          <p className="text-gray-600 mt-4">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return null;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Image Gallery */}
      <div className="bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Main Image */}
            <div className="relative">
              <img
                src={resolvePropertyImageUrl(property.images[selectedImage])}
                alt={property.title}
                className="w-full h-96 object-cover rounded-xl"
              />
              <button
                onClick={handleFavoriteToggle}
                className={`absolute top-4 left-4 p-3 rounded-full transition-all ${
                  isFavorite ? 'bg-red-500 text-white' : 'bg-white text-gray-700'
                }`}
              >
                <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Thumbnail Images */}
            <div className="grid grid-cols-2 gap-4">
              {property.images.slice(0, 4).map((image, index) => (
                <img
                  key={index}
                  src={resolvePropertyImageUrl(image)}
                  alt={`${property.title} ${index + 1}`}
                  onClick={() => setSelectedImage(index)}
                  className={`w-full h-44 object-cover rounded-xl cursor-pointer transition-all ${
                    selectedImage === index ? 'ring-4 ring-gold-600' : 'hover:opacity-75'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Property Details */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Price */}
            <div className="card p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-5 h-5" />
                    <span>{property.address}, {property.city}</span>
                  </div>
                </div>
                <span className="px-4 py-2 bg-gold-100 text-gold-800 rounded-full font-medium">
                  {PropertyStatusLabels[property.status]}
                </span>
              </div>
              <p className="text-4xl font-bold text-gold-600">{formatPrice(property.price)}</p>
            </div>

            {/* Features */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold mb-4">المواصفات</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gold-50 rounded-lg">
                    <Bed className="w-6 h-6 text-gold-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">غرف النوم</p>
                    <p className="font-bold">{property.bedrooms}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gold-50 rounded-lg">
                    <Bath className="w-6 h-6 text-gold-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">الحمامات</p>
                    <p className="font-bold">{property.bathrooms}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gold-50 rounded-lg">
                    <Maximize className="w-6 h-6 text-gold-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">المساحة</p>
                    <p className="font-bold">{property.squareFeet} م²</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gold-50 rounded-lg">
                    <Calendar className="w-6 h-6 text-gold-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">سنة البناء</p>
                    <p className="font-bold">{property.yearBuilt}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold mb-4">الوصف</h2>
              <p className="text-gray-700 leading-relaxed">{property.description}</p>
            </div>

            {/* Amenities */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold mb-4">المرافق</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  {property.hasParking ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                  <span>موقف سيارات</span>
                </div>
                <div className="flex items-center gap-2">
                  {property.hasGarden ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                  <span>حديقة</span>
                </div>
                <div className="flex items-center gap-2">
                  {property.hasPool ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                  <span>مسبح</span>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold mb-4">التقييمات والمراجعات</h2>

              {/* Average Rating */}
              {property.totalReviews > 0 && (
                <div className="flex items-center gap-4 mb-6 p-4 bg-gold-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-gold-600">
                      {property.averageRating.toFixed(1)}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.round(property.averageRating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-600">
                      بناءً على {property.totalReviews} تقييم
                    </p>
                  </div>
                </div>
              )}

              {/* Add Review Form */}
              {isAuthenticated && (
                <form onSubmit={handleSubmitReview} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-bold mb-3">أضف تقييمك</h3>
                  
                  {/* Rating Stars */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm text-gray-600">التقييم:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  {/* Comment */}
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="input-field mb-3"
                    rows={4}
                    placeholder="اكتب تعليقك هنا..."
                    required
                  />

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="btn-primary flex items-center gap-2 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {isSubmittingReview ? 'جاري الإرسال...' : 'إرسال التقييم'}
                  </button>
                </form>
              )}

              {/* Reviews List */}
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-bold">{review.userName}</p>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">
                        {format(new Date(review.createdAt), 'dd MMMM yyyy', { locale: ar })}
                      </span>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h3 className="text-xl font-bold mb-4">معلومات العقار</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">النوع</span>
                  <span className="font-medium">{PropertyTypeLabels[property.propertyType]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الحالة</span>
                  <span className="font-medium">{PropertyStatusLabels[property.status]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">المالك</span>
                  <span className="font-medium">
                    {getPropertyOwnerDisplay(property) || 'غير متوفر'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">تاريخ الإضافة</span>
                  <span className="font-medium">
                    {format(new Date(property.createdAt), 'dd/MM/yyyy')}
                  </span>
                </div>
              </div>

              {whatsAppLink && (
                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full mb-3 flex items-center justify-center gap-2 rounded-lg bg-green-700 px-6 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-green-800"
                >
                  <MessageCircle className="w-5 h-5" />
                  تواصل عبر واتساب
                </a>
              )}
              <button
                type="button"
                onClick={() => openContactForm('contact')}
                className="w-full btn-primary mb-3"
              >
                تواصل مع المالك
              </button>
              <button
                type="button"
                onClick={() => openContactForm('viewing')}
                className="w-full btn-outline"
              >
                جدولة معاينة
              </button>
            </div>
          </div>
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
