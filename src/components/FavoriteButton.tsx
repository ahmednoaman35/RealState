import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';

interface FavoriteButtonProps {
  propertyId: string;
  className?: string;
  onChange?: () => void;
}

export default function FavoriteButton({ propertyId, className, onChange }: FavoriteButtonProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isFavorite = useFavoritesStore((s) => s.ids.has(propertyId));
  const toggle = useFavoritesStore((s) => s.toggle);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = async () => {
    if (!isAuthenticated) {
      toast.error('يجب تسجيل الدخول أولاً');
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }

    setBusy(true);
    try {
      const added = await toggle(propertyId);
      toast.success(added ? 'تمت الإضافة للمفضلة' : 'تمت الإزالة من المفضلة');
      onChange?.();
    } catch {
      // Error handled by API interceptor
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
      className={clsx(
        'flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow transition-colors hover:bg-white disabled:opacity-60',
        isFavorite ? 'text-red-600' : 'text-stone-700 hover:text-red-600',
        className
      )}
    >
      <Heart className={clsx('h-5 w-5', isFavorite && 'fill-current')} />
    </button>
  );
}
