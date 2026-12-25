import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import PropertyCard, { PropertyGridSkeleton } from '@/components/PropertyCard';
import Pagination from '@/components/Pagination';
import { favoriteService } from '@/services/favoriteService';
import type { PagedResponse, Property } from '@/types';

const PAGE_SIZE = 12;

export default function FavoritesPage() {
  const [result, setResult] = useState<PagedResponse<Property> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    try {
      const data = await favoriteService.getMyFavorites(page, PAGE_SIZE);
      // Removing the last card of the last page leaves it empty
      if (data.data.length === 0 && page > 1) setPage(page - 1);
      else setResult(data);
    } catch {
      // Error handled by API interceptor
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-red-50 p-3">
          <Heart className="h-8 w-8 fill-current text-red-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-stone-900">المفضلة</h1>
          <p className="text-stone-600">العقارات التي حفظتها للرجوع إليها</p>
        </div>
      </div>

      {loading ? (
        <PropertyGridSkeleton count={3} />
      ) : !result ? (
        <div className="card p-10 text-center">
          <p className="mb-4 text-stone-600">تعذّر تحميل المفضلة.</p>
          <button type="button" onClick={() => void load()} className="btn-secondary">
            إعادة المحاولة
          </button>
        </div>
      ) : result.data.length === 0 ? (
        <div className="card mx-auto max-w-xl p-10 text-center">
          <Heart className="mx-auto mb-4 h-16 w-16 text-stone-300" />
          <h2 className="mb-2 text-xl font-bold text-stone-900">لا توجد عقارات في المفضلة</h2>
          <p className="mb-6 text-stone-600">اضغط على القلب في أي عقار يعجبك وستجده هنا.</p>
          <Link to="/properties" className="btn-primary inline-block">
            استكشف العقارات
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((p) => (
              <PropertyCard key={p.id} property={p} onFavoriteChange={() => void load()} />
            ))}
          </div>
          <Pagination page={page} totalPages={result.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
