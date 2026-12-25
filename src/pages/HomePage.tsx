import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, MessageCircle, Search, SlidersHorizontal } from 'lucide-react';
import PropertyCard, { PropertyGridSkeleton } from '@/components/PropertyCard';
import Skyline from '@/components/Skyline';
import { propertyService } from '@/services/propertyService';
import { Property, PropertyType, PropertyTypeLabels } from '@/types';

const QUICK_TYPES = [PropertyType.Apartment, PropertyType.Villa, PropertyType.Studio, PropertyType.Commercial];

const STEPS = [
  { icon: SlidersHorizontal, title: 'ابحث بشروطك', text: 'حدد المدينة والنوع والسعر وعدد الغرف، وشاهد ما يناسبك فقط.' },
  { icon: MessageCircle, title: 'راسل المالك', text: 'تواصل مباشرة عبر واتساب أو أرسل طلباً من صفحة العقار.' },
  { icon: CalendarCheck, title: 'حدد موعد المعاينة', text: 'اختر الموعد الذي يناسبك وسيصل طلبك إلى المالك.' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const data = await propertyService.getAll({ pageNumber: 1, pageSize: 6 });
      setProperties(data.data);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    new FormData(e.currentTarget).forEach((value, key) => {
      const text = String(value).trim();
      if (text) params.set(key, text);
    });
    navigate(`/properties?${params}`);
  };

  return (
    <>
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-stone-900 via-stone-800 to-gold-900">
        <Skyline className="absolute inset-x-0 bottom-0 -z-10 h-56 w-full md:h-72" />
        <div className="container mx-auto px-4 pb-56 pt-16 md:pb-72 md:pt-24">
          <div className="mx-auto max-w-4xl">
            <h1 className="mb-4 text-center text-4xl font-bold leading-tight text-white md:text-6xl md:leading-tight">
              اعثر على <span className="text-gold-300">منزل أحلامك</span>
            </h1>
            <p className="mb-10 text-center text-lg text-stone-200 md:text-xl">
              تصفح العقارات المعروضة وتواصل مع المالك مباشرة.
            </p>

            <form
              onSubmit={handleSearch}
              role="search"
              className="grid gap-3 rounded-2xl bg-white p-4 shadow-2xl md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end"
            >
              <div>
                <label htmlFor="home-city" className="mb-1.5 block text-sm font-medium text-stone-700">
                  المدينة
                </label>
                <input id="home-city" name="city" className="input-field" placeholder="مثال: القاهرة" />
              </div>
              <div>
                <label htmlFor="home-type" className="mb-1.5 block text-sm font-medium text-stone-700">
                  نوع العقار
                </label>
                <select id="home-type" name="type" className="input-field" defaultValue="">
                  <option value="">الكل</option>
                  {Object.entries(PropertyTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="home-price" className="mb-1.5 block text-sm font-medium text-stone-700">
                  أقصى سعر (جنيه)
                </label>
                <input
                  id="home-price"
                  name="maxPrice"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  className="input-field"
                  placeholder="بدون حد"
                />
              </div>
              <button type="submit" className="btn-primary flex h-12 items-center justify-center gap-2">
                <Search className="h-5 w-5" />
                بحث
              </button>
            </form>

            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {QUICK_TYPES.map((t) => (
                <li key={t}>
                  <Link
                    to={`/properties?type=${t}`}
                    className="block rounded-full border border-white/30 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
                  >
                    {PropertyTypeLabels[t]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-bold text-stone-900">أحدث العقارات</h2>
          <Link to="/properties" className="flex items-center gap-2 font-semibold text-gold-700 hover:text-gold-800">
            عرض الكل
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </div>

        {failed ? (
          <div className="card p-10 text-center">
            <p className="mb-4 text-stone-600">تعذّر تحميل العقارات.</p>
            <button type="button" onClick={() => void load()} className="btn-secondary">
              إعادة المحاولة
            </button>
          </div>
        ) : !properties ? (
          <PropertyGridSkeleton />
        ) : properties.length === 0 ? (
          <p className="card p-10 text-center text-stone-600">لا توجد عقارات معروضة حالياً.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-stone-200 bg-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-10 text-3xl font-bold text-stone-900">كيف تصل إلى عقارك؟</h2>
          <ol className="grid gap-10 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <Icon className="mt-1 h-7 w-7 shrink-0 text-gold-700" aria-hidden />
                <div>
                  <h3 className="mb-1 text-lg font-bold text-stone-900">{title}</h3>
                  <p className="leading-relaxed text-stone-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-stone-900 p-8 text-white md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="mb-2 text-3xl font-bold">لديك عقار للبيع؟</h2>
            <p className="text-lg text-stone-300">أضف صوره وتفاصيله، واستقبل طلبات المهتمين في حسابك.</p>
          </div>
          <Link
            to="/properties/new"
            className="shrink-0 rounded-lg bg-gold-400 px-8 py-3.5 text-lg font-bold text-stone-950 transition-colors hover:bg-gold-300"
          >
            أضف عقارك
          </Link>
        </div>
      </section>
    </>
  );
}
