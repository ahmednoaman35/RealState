import { Link } from 'react-router-dom';
import PlanBLogo from '@/components/PlanBLogo';
import { PropertyType, PropertyTypeLabels } from '@/types';

const TYPES = [PropertyType.Apartment, PropertyType.Villa, PropertyType.Studio, PropertyType.Commercial];
const link = 'text-stone-300 transition-colors hover:text-gold-300';

export default function Footer() {
  return (
    <footer className="border-t border-gold-600/30 bg-stone-950 text-white">
      <div className="container mx-auto grid gap-10 px-4 py-12 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          <PlanBLogo variant="dark" />
          <p className="mt-4 leading-relaxed text-stone-400">
            تصفح العقارات، وتواصل مع المالك مباشرة، أو اعرض عقارك للبيع.
          </p>
        </div>
        <nav aria-label="تصفح حسب النوع">
          <h2 className="mb-4 font-bold">تصفح</h2>
          <ul className="space-y-3">
            <li>
              <Link to="/properties" className={link}>
                كل العقارات
              </Link>
            </li>
            {TYPES.map((t) => (
              <li key={t}>
                <Link to={`/properties?type=${t}`} className={link}>
                  {PropertyTypeLabels[t]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="حسابك">
          <h2 className="mb-4 font-bold">حسابك</h2>
          <ul className="space-y-3">
            <li>
              <Link to="/properties/new" className={link}>
                أضف عقارك
              </Link>
            </li>
            <li>
              <Link to="/favorites" className={link}>
                المفضلة
              </Link>
            </li>
            <li>
              <Link to="/inquiries" className={link}>
                طلبات التواصل
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <p className="border-t border-white/10 px-4 py-5 text-center text-sm text-stone-400">
        © {new Date().getFullYear()} Plan B للعقارات. جميع الحقوق محفوظة.
      </p>
    </footer>
  );
}
