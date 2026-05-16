import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, Building2, PlusCircle, BadgeCheck } from 'lucide-react';
import { propertyService } from '@/services/propertyService';
import { Property, PropertyStatus, PropertyStatusLabels } from '@/types';
import { resolvePropertyImageUrl } from '@/lib/mediaUrl';
import toast from 'react-hot-toast';

const PAGE_SIZE = 12;

export default function MyPropertiesPage() {
  const [allItems, setAllItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [markingSoldId, setMarkingSoldId] = useState<string | null>(null);
  const [fetchFailed, setFetchFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await propertyService.getMine();
      setFetchFailed(false);
      setAllItems(rows);
    } catch {
      setFetchFailed(true);
      setAllItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(allItems.length / PAGE_SIZE)),
    [allItems.length]
  );

  const items = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return allItems.slice(start, start + PAGE_SIZE);
  }, [allItems, page]);

  const handleDelete = async (p: Property) => {
    if (!window.confirm(`حذف العقار «${p.title}»؟ لا يمكن التراجع.`)) return;
    try {
      await propertyService.delete(p.id);
      toast.success('تم حذف العقار');
      setPage(1);
      void load();
    } catch {
      // interceptor
    }
  };

  const handleMarkSold = async (p: Property) => {
    if (p.status === PropertyStatus.Sold) return;
    if (!window.confirm(`تسجيل العقار «${p.title}» كـ مباع؟`)) return;
    setMarkingSoldId(p.id);
    try {
      await propertyService.sell(p.id);
      toast.success('تم تسجيل العقار كمباع');
      void load();
    } catch {
      // interceptor
    } finally {
      setMarkingSoldId(null);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gold-100 p-3">
            <Building2 className="h-8 w-8 text-gold-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">عقاراتي</h1>
            <p className="text-gray-600">عرض وتعديل وحذف إعلاناتك</p>
          </div>
        </div>
        <Link to="/properties/new" className="btn-primary inline-flex items-center gap-2">
          <PlusCircle className="h-5 w-5" />
          إضافة عقار
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-gold-600 border-t-transparent" />
        </div>
      ) : allItems.length === 0 ? (
        <div className="card mx-auto max-w-xl p-10 text-center">
          <Building2 className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <h2 className="mb-2 text-xl font-bold text-gray-900">لا توجد عقارات في قائمتك</h2>
          {fetchFailed ? (
            <p className="mb-4 leading-relaxed text-gray-600">
              تعذّر تحميل قائمة عقاراتك. جرّب «إعادة المحاولة» بعد التأكد من الشبكة وتسجيل الدخول. إذا
              كان المسار في Swagger مختلفاً، اضبط{' '}
              <span className="font-mono text-sm text-gray-800">VITE_PROPERTY_MINE_PATH</span> ثم أعد
              تشغيل السيرفر المحلي.
            </p>
          ) : (
            <p className="mb-4 leading-relaxed text-gray-600">
              لم تُضف أي إعلان بعد. يمكنك إنشاء إعلان جديد، أو تصفح كل العقارات العامة.
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/properties/new" className="btn-primary inline-block">
              إضافة عقار
            </Link>
            <Link to="/properties" className="btn-outline inline-block">
              تصفح العقارات
            </Link>
            {fetchFailed && (
              <button type="button" onClick={() => void load()} className="btn-secondary">
                إعادة المحاولة
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {items.map((p) => (
              <div key={p.id} className="card flex flex-col overflow-hidden md:flex-row">
                <div className="h-48 w-full shrink-0 md:h-auto md:w-52">
                  <img
                    src={resolvePropertyImageUrl(p.images[0])}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.status === PropertyStatus.Sold
                          ? 'bg-stone-200 text-stone-800'
                          : 'bg-gold-100 text-gold-900'
                      }`}
                    >
                      {PropertyStatusLabels[p.status]}
                    </span>
                  </div>
                  <h3 className="mb-1 line-clamp-2 font-bold text-gray-900">{p.title}</h3>
                  <p className="mb-2 text-sm text-gray-600">
                    {p.city} — {p.location}
                  </p>
                  <p className="mb-4 text-lg font-bold text-gold-600">{formatPrice(p.price)}</p>
                  <div className="mt-auto flex flex-col gap-2">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/properties/${p.id}/edit`}
                        className="btn-outline inline-flex flex-1 items-center justify-center gap-2 py-2 text-sm min-w-[7rem]"
                      >
                        <Pencil className="h-4 w-4" />
                        تعديل
                      </Link>
                      {p.status !== PropertyStatus.Sold && (
                        <button
                          type="button"
                          disabled={markingSoldId === p.id}
                          onClick={() => void handleMarkSold(p)}
                          className="inline-flex flex-1 min-w-[7rem] items-center justify-center gap-2 rounded-lg border-2 border-gold-500 bg-gradient-to-br from-gold-50 to-white py-2 text-sm font-semibold text-gold-900 shadow-sm hover:border-gold-600 hover:from-gold-100 disabled:opacity-60"
                        >
                          <BadgeCheck className="h-4 w-4 shrink-0" />
                          {markingSoldId === p.id ? 'جاري التسجيل…' : 'تسجيل كمباع'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleDelete(p)}
                        className="inline-flex flex-1 min-w-[7rem] items-center justify-center gap-2 rounded-lg border-2 border-red-200 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        حذف
                      </button>
                    </div>
                    <Link
                      to={`/properties/${p.id}`}
                      className="w-full text-center text-sm font-medium text-gold-600 hover:underline"
                    >
                      عرض الإعلان
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-secondary disabled:opacity-40"
              >
                السابق
              </button>
              <span className="flex items-center px-4 text-gray-700">
                صفحة {page} من {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="btn-secondary disabled:opacity-40"
              >
                التالي
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
