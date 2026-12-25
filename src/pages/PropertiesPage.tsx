import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import PropertyCard, { PropertyGridSkeleton } from '@/components/PropertyCard';
import Pagination from '@/components/Pagination';
import { formatNumber } from '@/lib/format';
import { propertyService } from '@/services/propertyService';
import { PagedResponse, Property, PropertyFilterParams, PropertyStatus, PropertyTypeLabels } from '@/types';

const PAGE_SIZE = 12;

const SORTS: Record<string, { label: string; sortBy: string; sortDescending: boolean }> = {
  newest: { label: 'الأحدث', sortBy: 'created', sortDescending: true },
  cheapest: { label: 'السعر: من الأقل', sortBy: 'price', sortDescending: false },
  priciest: { label: 'السعر: من الأعلى', sortBy: 'price', sortDescending: true },
  rating: { label: 'الأعلى تقييماً', sortBy: 'rating', sortDescending: true },
};

const FEATURES = [
  { key: 'available', label: 'المتاح فقط' },
  { key: 'parking', label: 'موقف سيارات' },
  { key: 'garden', label: 'حديقة' },
  { key: 'pool', label: 'مسبح' },
];
/** الفلاتر الموجودة داخل «فلاتر أكثر». */
const EXTRA_KEYS = ['area', 'minPrice', 'maxPrice', 'beds', 'baths', ...FEATURES.map((f) => f.key)];

/** الفلاتر محفوظة في عنوان الصفحة، فيعمل زر الرجوع ويمكن إرسال رابط النتائج. */
function toRequest(params: URLSearchParams): PropertyFilterParams {
  const text = (key: string) => params.get(key)?.trim() || undefined;
  const whole = (key: string) => {
    const n = Number(params.get(key));
    return Number.isSafeInteger(n) && n > 0 ? n : undefined;
  };
  const flag = (key: string) => params.get(key) === '1' || undefined;
  const type = whole('type');
  const { sortBy, sortDescending } = SORTS[params.get('sort') ?? ''] ?? SORTS.newest;

  return {
    city: text('city'),
    location: text('area'),
    propertyType: type && type in PropertyTypeLabels ? type : undefined,
    minPrice: whole('minPrice'),
    maxPrice: whole('maxPrice'),
    minBedrooms: whole('beds'),
    minBathrooms: whole('baths'),
    status: flag('available') && PropertyStatus.Available,
    hasParking: flag('parking'),
    hasGarden: flag('garden'),
    hasPool: flag('pool'),
    sortBy,
    sortDescending,
    pageNumber: Math.min(whole('page') ?? 1, 100_000),
    pageSize: PAGE_SIZE,
  };
}

interface TextFilterProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  numeric?: boolean;
  onCommit: (value: string) => void;
}

/** يبحث بعد توقف المستخدم عن الكتابة بدلاً من طلب مع كل حرف. */
function TextFilter({ id, label, value, placeholder, numeric, onCommit }: TextFilterProps) {
  const [draft, setDraft] = useState(value);
  const commit = useRef(onCommit);
  commit.current = onCommit;

  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (draft.trim() === value) return;
    const timer = setTimeout(() => commit.current(draft.trim()), 450);
    return () => clearTimeout(timer);
  }, [draft, value]);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
      </label>
      <input
        id={id}
        type={numeric ? 'number' : 'text'}
        min={numeric ? 0 : undefined}
        inputMode={numeric ? 'numeric' : undefined}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="input-field"
        placeholder={placeholder}
      />
    </div>
  );
}

export default function PropertiesPage() {
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const request = useMemo(() => toRequest(new URLSearchParams(query)), [query]);

  const [result, setResult] = useState<PagedResponse<Property> | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  const extraCount = EXTRA_KEYS.filter((k) => params.get(k)).length;
  const [showExtra, setShowExtra] = useState(extraCount > 0);
  const hasFilters = extraCount > 0 || !!params.get('city') || !!params.get('type');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    propertyService
      .getAll(request)
      .then((data) => {
        if (cancelled) return;
        setResult(data);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('failed');
      });
    return () => {
      cancelled = true;
    };
  }, [request, attempt]);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next, { replace: true });
  };

  const clearFilters = () => {
    const sort = params.get('sort');
    setParams(sort ? { sort } : {}, { replace: true });
  };

  const goToPage = (page: number) => {
    const next = new URLSearchParams(params);
    next.set('page', String(page));
    setParams(next);
    window.scrollTo(0, 0);
  };

  const text = (key: string, label: string, placeholder: string, numeric = false) => (
    <TextFilter
      id={`filter-${key}`}
      label={label}
      placeholder={placeholder}
      numeric={numeric}
      value={params.get(key) ?? ''}
      onCommit={(v) => setFilter(key, v)}
    />
  );

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-stone-900 md:text-4xl">العقارات</h1>

      <div className="card mb-8 p-4 md:p-5">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-end">
          <div className="col-span-2 md:col-span-1">{text('city', 'المدينة', 'مثال: القاهرة')}</div>
          <div>
            <label htmlFor="filter-type" className="mb-1.5 block text-sm font-medium text-stone-700">
              نوع العقار
            </label>
            <select
              id="filter-type"
              value={request.propertyType ?? ''}
              onChange={(e) => setFilter('type', e.target.value)}
              className="input-field"
            >
              <option value="">الكل</option>
              {Object.entries(PropertyTypeLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-sort" className="mb-1.5 block text-sm font-medium text-stone-700">
              الترتيب
            </label>
            <select
              id="filter-sort"
              value={params.get('sort') ?? 'newest'}
              onChange={(e) => setFilter('sort', e.target.value === 'newest' ? '' : e.target.value)}
              className="input-field"
            >
              {Object.entries(SORTS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setShowExtra((v) => !v)}
            aria-expanded={showExtra}
            aria-controls="extra-filters"
            className="btn-outline col-span-2 flex h-12 items-center justify-center gap-2 md:col-span-1"
          >
            <SlidersHorizontal className="h-5 w-5" />
            فلاتر أكثر
            {extraCount > 0 && (
              <span className="flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-gold-700 px-1.5 text-sm text-white">
                {extraCount}
              </span>
            )}
          </button>
        </div>

        {showExtra && (
          <div id="extra-filters" className="mt-5 border-t border-stone-200 pt-5">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              <div className="col-span-2 md:col-span-1">{text('area', 'المنطقة', 'مثال: المعادي')}</div>
              {text('minPrice', 'السعر من', '0', true)}
              {text('maxPrice', 'السعر إلى', 'بدون حد', true)}
              {text('beds', 'أقل عدد غرف', 'أي عدد', true)}
              {text('baths', 'أقل عدد حمامات', 'أي عدد', true)}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              {FEATURES.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 py-1">
                  <input
                    type="checkbox"
                    checked={params.get(key) === '1'}
                    onChange={(e) => setFilter(key, e.target.checked ? '1' : '')}
                    className="h-5 w-5 accent-gold-700"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mb-5 flex min-h-[2rem] flex-wrap items-center justify-between gap-3">
        <p className="text-stone-600" aria-live="polite">
          {status === 'loading'
            ? 'جاري التحميل...'
            : status === 'ready' && result
              ? `عدد النتائج: ${formatNumber(result.totalRecords)}`
              : ''}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="flex items-center gap-1 rounded font-medium text-red-700 hover:text-red-800"
          >
            <X className="h-4 w-4" />
            مسح الفلاتر
          </button>
        )}
      </div>

      {status === 'loading' ? (
        <PropertyGridSkeleton />
      ) : status === 'failed' || !result ? (
        <div className="card p-10 text-center">
          <p className="mb-4 text-stone-600">تعذّر تحميل العقارات.</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="btn-secondary">
            إعادة المحاولة
          </button>
        </div>
      ) : result.data.length === 0 ? (
        <div className="card p-10 text-center">
          <Search className="mx-auto mb-4 h-14 w-14 text-stone-300" />
          <h2 className="mb-2 text-xl font-bold text-stone-900">لا توجد نتائج</h2>
          <p className="text-stone-600">
            {hasFilters ? 'جرّب توسيع نطاق السعر أو مسح بعض الفلاتر.' : 'لا توجد عقارات معروضة حالياً.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
          <Pagination page={request.pageNumber ?? 1} totalPages={result.totalPages} onChange={goToPage} />
        </>
      )}
    </div>
  );
}
