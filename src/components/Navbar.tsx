import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  Heart,
  PlusCircle,
  LogOut,
  User,
  LogIn,
  UserCircle,
  Shield,
  ListChecks,
  Inbox,
  Menu,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import PlanBLogo from '@/components/PlanBLogo';

export default function Navbar() {
  const { isAuthenticated, user, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    toast.success('تم تسجيل الخروج بنجاح');
    navigate('/');
  };

  const links = [
    { to: '/', label: 'الرئيسية' },
    { to: '/properties', label: 'العقارات' },
    ...(isAuthenticated
      ? [
          { to: '/my-properties', label: 'عقاراتي', icon: ListChecks },
          { to: '/inquiries', label: 'الطلبات', icon: Inbox },
          { to: '/favorites', label: 'المفضلة', icon: Heart },
          { to: '/properties/new', label: 'إضافة عقار', icon: PlusCircle },
          { to: '/profile', label: 'حسابي', icon: UserCircle },
        ]
      : []),
    ...(isAuthenticated && isAdmin() ? [{ to: '/admin', label: 'إدارة', icon: Shield }] : []),
  ];

  // The signed-in menu is long and only fits on wide screens; the visitor menu fits much earlier
  const inlineMenu = isAuthenticated ? 'hidden xl:flex' : 'hidden md:flex';
  const compactMenu = isAuthenticated ? 'xl:hidden' : 'md:hidden';

  const renderLinks = (className: string) =>
    links.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        end
        onClick={() => setMenuOpen(false)}
        className={({ isActive }) =>
          clsx(
            'flex items-center gap-2 border-b-2 py-1 font-medium transition-colors hover:text-gold-700',
            isActive ? 'border-gold-600 text-gold-800' : 'border-transparent text-stone-700',
            className
          )
        }
      >
        {Icon && <Icon className="w-5 h-5 text-gold-600" />}
        {label}
      </NavLink>
    ));

  const account = isAuthenticated ? (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 px-4 py-2 bg-gold-50 rounded-lg border border-gold-200/80">
        <User className="w-5 h-5 text-gold-700" />
        <span className="text-sm font-medium text-gold-900">
          {user?.firstName} {user?.lastName}
        </span>
      </div>
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
      >
        <LogOut className="w-5 h-5" />
        <span className="font-medium">خروج</span>
      </button>
    </div>
  ) : (
    <div className="flex items-center gap-3">
      <Link
        to="/login"
        onClick={() => setMenuOpen(false)}
        className="flex items-center gap-2 px-4 py-2 text-gold-700 hover:bg-gold-50 rounded-lg transition-colors font-medium"
      >
        <LogIn className="w-5 h-5" />
        دخول
      </Link>
      <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary">
        تسجيل جديد
      </Link>
    </div>
  );

  return (
    <nav className="bg-white/95 backdrop-blur-sm border-b border-gold-200/60 shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-[4.25rem]">
          <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <PlanBLogo />
          </Link>

          <div className={clsx('items-center', isAuthenticated ? 'gap-4 2xl:gap-6' : 'gap-6', inlineMenu)}>
            {renderLinks('')}
            {account}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className={clsx('p-2 rounded-lg text-stone-700 hover:bg-gold-50', compactMenu)}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {menuOpen && (
          <div
            id="mobile-menu"
            className={clsx(
              'max-h-[calc(100vh-4.25rem)] overflow-y-auto border-t border-gold-200/60 py-3',
              compactMenu
            )}
          >
            {renderLinks('px-2 py-3')}
            <div className="mt-2 border-t border-gold-200/60 pt-4 pb-1">{account}</div>
          </div>
        )}
      </div>
    </nav>
  );
}
