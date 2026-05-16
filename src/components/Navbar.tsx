import { Link, useNavigate } from 'react-router-dom';
import { Heart, PlusCircle, LogOut, User, LogIn, UserCircle, Shield, ListChecks } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import PlanBLogo from '@/components/PlanBLogo';

export default function Navbar() {
  const { isAuthenticated, user, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('تم تسجيل الخروج بنجاح');
    navigate('/');
  };

  const linkClass =
    'text-stone-700 hover:text-gold-700 transition-colors font-medium';

  return (
    <nav className="bg-white/95 backdrop-blur-sm border-b border-gold-200/60 shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-[4.25rem]">
          <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <PlanBLogo />
          </Link>

          <div className="flex items-center gap-6">
            <Link to="/" className={linkClass}>
              الرئيسية
            </Link>

            <Link to="/properties" className={linkClass}>
              العقارات
            </Link>

            {isAuthenticated && (
              <>
                <Link to="/my-properties" className={`flex items-center gap-2 ${linkClass}`}>
                  <ListChecks className="w-5 h-5 text-gold-600" />
                  عقاراتي
                </Link>

                <Link to="/favorites" className={`flex items-center gap-2 ${linkClass}`}>
                  <Heart className="w-5 h-5 text-gold-600" />
                  المفضلة
                </Link>

                <Link to="/properties/new" className={`flex items-center gap-2 ${linkClass}`}>
                  <PlusCircle className="w-5 h-5 text-gold-600" />
                  إضافة عقار
                </Link>

                <Link to="/profile" className={`flex items-center gap-2 ${linkClass}`}>
                  <UserCircle className="w-5 h-5 text-gold-600" />
                  حسابي
                </Link>

                {isAdmin() && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 text-gold-900 hover:text-gold-700 transition-colors font-medium"
                  >
                    <Shield className="w-5 h-5" />
                    إدارة
                  </Link>
                )}
              </>
            )}

            {isAuthenticated ? (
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
                  className="flex items-center gap-2 px-4 py-2 text-gold-700 hover:bg-gold-50 rounded-lg transition-colors font-medium"
                >
                  <LogIn className="w-5 h-5" />
                  دخول
                </Link>
                <Link to="/register" className="btn-primary">
                  تسجيل جديد
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
