import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, TrendingUp, Shield, Zap } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import { propertyService } from '@/services/propertyService';
import { Property } from '@/types';

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const data = await propertyService.getAll({ pageNumber: 1, pageSize: 6 });
      setProperties(data.data);
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Hero — صورة رئيسية + طبقات للوضوح والثيم الأبيض والذهبي */}
      <section className="relative flex min-h-[min(85vh,820px)] items-center overflow-hidden border-b border-gold-200/30">
        <img
          src="/hero-plan-b.png"
          alt="مجمع سكني حديث — Plan B للعقارات"
          className="absolute inset-0 h-full w-full object-cover object-center"
          fetchPriority="high"
          decoding="async"
        />
        {/* تغميق يمين الصفحة (بداية النص في RTL) */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-stone-950/90 via-stone-950/50 to-transparent md:from-stone-950/85 md:via-stone-900/35"
          aria-hidden
        />
        {/* تدرّج سفلي للانتقال إلى المحتوى التالي */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-stone-950/25"
          aria-hidden
        />
        {/* لمسة ذهبية خفيفة فوق الصورة */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-gold-500/15 via-transparent to-amber-900/20" aria-hidden />

        <div className="container relative z-10 mx-auto px-4 py-16 md:py-24">
          <div className="max-w-2xl rounded-2xl border border-white/10 bg-stone-950/25 p-6 shadow-2xl backdrop-blur-[2px] md:p-10 md:backdrop-blur-sm">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-gold-300 drop-shadow-sm">
              Plan B
            </p>
            <h1 className="mb-6 text-4xl font-bold leading-tight text-white drop-shadow-md md:text-5xl md:leading-tight">
              اعثر على{' '}
              <span className="bg-gradient-to-l from-amber-200 via-gold-300 to-gold-500 bg-clip-text text-transparent">
                منزل أحلامك
              </span>
            </h1>
            <p className="mb-10 text-lg text-stone-200 drop-shadow-sm md:text-xl">
              استكشف العقارات المميزة بخدمة احترافية — هوية موثوقة بأسلوب أبيض وذهبي راقٍ.
            </p>
            <Link
              to="/properties"
              className="inline-block rounded-lg bg-gold-500 px-8 py-4 text-lg font-bold text-stone-950 shadow-lg shadow-gold-900/40 transition hover:bg-gold-400"
            >
              استكشف العقارات
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-[5]">
          <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg" className="h-auto w-full" preserveAspectRatio="none">
            <path
              fill="#fafaf9"
              d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
            />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="bg-stone-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-stone-900">لماذا Plan B؟</h2>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="card border border-gold-100/80 p-8 text-center shadow-sm">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gold-100">
                <Search className="h-8 w-8 text-gold-700" />
              </div>
              <h3 className="mb-3 text-xl font-bold">بحث متقدم</h3>
              <p className="text-stone-600">
                ابحث عن العقار المثالي باستخدام فلاتر متقدمة ونتائج دقيقة
              </p>
            </div>

            <div className="card border border-gold-100/80 p-8 text-center shadow-sm">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gold-50 ring-2 ring-gold-200/60">
                <Shield className="h-8 w-8 text-gold-700" />
              </div>
              <h3 className="mb-3 text-xl font-bold">موثوقية عالية</h3>
              <p className="text-stone-600">
                جميع العقارات معتمدة ومتحقق منها لضمان تجربة آمنة
              </p>
            </div>

            <div className="card border border-gold-100/80 p-8 text-center shadow-sm">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
                <Zap className="h-8 w-8 text-gold-600" />
              </div>
              <h3 className="mb-3 text-xl font-bold">سرعة وسهولة</h3>
              <p className="text-stone-600">منصة سهلة الاستخدام توفر لك الوقت والجهد</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="mb-2 text-3xl font-bold text-stone-900">عقارات مميزة</h2>
              <p className="text-stone-600">اكتشف أحدث العقارات المضافة</p>
            </div>
            <Link
              to="/properties"
              className="flex items-center gap-2 font-medium text-gold-700 hover:text-gold-800"
            >
              عرض الكل
              <TrendingUp className="h-5 w-5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="py-12 text-center">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-gold-200 border-t-gold-600" />
              <p className="mt-4 text-stone-600">جاري التحميل...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-gold-200/50 bg-gradient-to-br from-stone-900 via-stone-900 to-gold-900 py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-4xl font-bold">هل لديك عقار للبيع؟</h2>
          <p className="mb-8 text-xl text-gold-100/90">
            انضم إلى Plan B واعرض عقاراتك لآلاف المهتمين
          </p>
          <Link
            to="/properties/new"
            className="inline-block rounded-lg bg-white px-8 py-4 text-lg font-bold text-gold-800 shadow-xl transition hover:bg-gold-50"
          >
            أضف عقارك الآن
          </Link>
        </div>
      </section>
    </div>
  );
}
