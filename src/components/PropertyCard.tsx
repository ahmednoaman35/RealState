import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { MapPin, Bed, Bath, Maximize, Star } from 'lucide-react';
import { Property, PropertyStatus, PropertyTypeLabels, PropertyStatusLabels } from '@/types';
import { formatCount, formatNumber, formatPrice } from '@/lib/format';
import FavoriteButton from '@/components/FavoriteButton';
import PropertyImage from '@/components/PropertyImage';

interface PropertyCardProps {
  property: Property;
  onFavoriteChange?: () => void;
}

export default function PropertyCard({ property, onFavoriteChange }: PropertyCardProps) {
  const available = property.status === PropertyStatus.Available;

  return (
    <article className="card group relative flex flex-col overflow-hidden transition-shadow duration-200 focus-within:shadow-lg hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-200">
        <PropertyImage
          path={property.images[0]}
          alt=""
          loading="lazy"
          decoding="async"
          className={clsx(
            'h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]',
            property.status === PropertyStatus.Sold && 'grayscale'
          )}
        />
        <span
          className={clsx(
            'absolute right-3 top-3 rounded-full px-3 py-1 text-sm font-semibold shadow-sm',
            available ? 'bg-white/95 text-green-800' : 'bg-stone-900/85 text-white'
          )}
        >
          {PropertyStatusLabels[property.status]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 flex items-center justify-between gap-3 text-sm text-stone-600">
          <span>{PropertyTypeLabels[property.propertyType]}</span>
          {property.totalReviews > 0 && (
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-current text-yellow-500" />
              <span className="font-semibold text-stone-900">{property.averageRating.toFixed(1)}</span>
              <span>({property.totalReviews})</span>
            </span>
          )}
        </div>

        <h3 className="mb-1 line-clamp-2 text-lg font-bold leading-snug text-stone-900">
          {/* The link covers the whole card; the favorite button sits above it */}
          <Link
            to={`/properties/${property.id}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-gold-500"
          >
            {property.title}
          </Link>
        </h3>

        <p className="mb-4 flex items-center gap-1.5 text-sm text-stone-600">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {property.location}، {property.city}
          </span>
        </p>

        <p className="mt-auto text-xl font-bold text-gold-700">{formatPrice(property.price)}</p>

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-stone-100 pt-4 text-sm text-stone-700">
          {property.bedrooms > 0 && (
            <li className="flex items-center gap-1.5">
              <Bed className="h-4 w-4 text-stone-400" aria-hidden />
              {formatCount(property.bedrooms, 'غرفة', 'غرفتان', 'غرف')}
            </li>
          )}
          {property.bathrooms > 0 && (
            <li className="flex items-center gap-1.5">
              <Bath className="h-4 w-4 text-stone-400" aria-hidden />
              {formatCount(property.bathrooms, 'حمام', 'حمامان', 'حمامات')}
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <Maximize className="h-4 w-4 text-stone-400" aria-hidden />
            {formatNumber(property.squareFeet)} م²
          </li>
        </ul>
      </div>

      <FavoriteButton
        propertyId={property.id}
        onChange={onFavoriteChange}
        className="absolute left-3 top-3 z-10"
      />
    </article>
  );
}

export function PropertyGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="جاري التحميل">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="skeleton aspect-[4/3] rounded-none" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-4 w-1/4" />
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-6 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
