import { Heart, MapPin, Bed, Bath, Maximize, Star } from 'lucide-react';
import { Property, PropertyTypeLabels, PropertyStatusLabels } from '@/types';
import { useState } from 'react';
import { favoriteService } from '@/services/favoriteService';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { resolvePropertyImageUrl } from '@/lib/mediaUrl';

interface PropertyCardProps {
  property: Property;
  onFavoriteChange?: () => void;
}

export default function PropertyCard({ property, onFavoriteChange }: PropertyCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('يجب تسجيل الدخول أولاً');
      navigate('/login');
      return;
    }

    setIsLoading(true);
    try {
      if (isFavorite) {
        await favoriteService.removeFromFavorites(property.id);
        toast.success('تمت الإزالة من المفضلة');
        setIsFavorite(false);
      } else {
        await favoriteService.addToFavorites(property.id);
        toast.success('تمت الإضافة للمفضلة');
        setIsFavorite(true);
      }
      onFavoriteChange?.();
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardClick = () => {
    navigate(`/properties/${property.id}`);
  };

  return (
    <div className="property-card" onClick={handleCardClick}>
      {/* Image */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={resolvePropertyImageUrl(property.images[0])}
          alt={property.title}
          className="w-full h-full object-cover"
        />
        
        {/* Favorite Button */}
        <button
          onClick={handleFavoriteClick}
          disabled={isLoading}
          className={`absolute top-3 left-3 p-2 rounded-full transition-all ${
            isFavorite
              ? 'bg-red-500 text-white'
              : 'bg-white text-gray-700 hover:bg-red-50'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Status Badge */}
        <div className="absolute top-3 right-3 px-3 py-1 bg-gold-600 text-white rounded-full text-sm font-medium shadow-sm">
          {PropertyStatusLabels[property.status]}
        </div>

        {/* Price */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
          <p className="text-white text-2xl font-bold">{formatPrice(property.price)}</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
          {property.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-2 text-gray-600 mb-3">
          <MapPin className="w-4 h-4" />
          <span className="text-sm">{property.city}, {property.location}</span>
        </div>

        {/* Type */}
        <div className="mb-3">
          <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
            {PropertyTypeLabels[property.propertyType]}
          </span>
        </div>

        {/* Features */}
        <div className="flex items-center gap-4 mb-3 text-gray-700">
          <div className="flex items-center gap-1">
            <Bed className="w-4 h-4" />
            <span className="text-sm">{property.bedrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="w-4 h-4" />
            <span className="text-sm">{property.bathrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Maximize className="w-4 h-4" />
            <span className="text-sm">{property.squareFeet} م²</span>
          </div>
        </div>

        {/* Rating */}
        {property.totalReviews > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="font-medium">{property.averageRating.toFixed(1)}</span>
            </div>
            <span className="text-sm text-gray-600">
              ({property.totalReviews} تقييم)
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
