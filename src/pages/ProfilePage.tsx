import { Link } from 'react-router-dom';
import { User, Heart, PlusCircle, Building2, Mail, Shield, Calendar, ListChecks, Inbox } from 'lucide-react';
import WhatsAppSettingsCard from '@/components/WhatsAppSettingsCard';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function ProfilePage() {
  const { user, isAdmin } = useAuthStore();

  if (!user) {
    return null;
  }

  const sessionLabel =
    user.expiresAt && !Number.isNaN(Date.parse(user.expiresAt))
      ? format(new Date(user.expiresAt), 'dd MMMM yyyy — HH:mm', { locale: ar })
      : null;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-gold-100 rounded-xl">
            <User className="w-8 h-8 text-gold-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">حسابي</h1>
            <p className="text-gray-600">بياناتك وروابط سريعة لأنشطتك</p>
          </div>
        </div>

        <div className="card p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">البيانات الأساسية</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-gray-500">الاسم</p>
                <p className="font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-gray-500">البريد الإلكتروني</p>
                <p className="font-medium text-gray-900 break-all">{user.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-gray-500">نوع الحساب</p>
                <p className="font-medium text-gray-900">
                  {isAdmin() ? 'مسؤول' : 'مستخدم'}
                </p>
                <p className="text-xs text-gray-500 mt-1">الدور: {user.role}</p>
              </div>
            </div>
            {sessionLabel && (
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-gray-500">انتهاء الجلسة (من الخادم)</p>
                  <p className="font-medium text-gray-900">{sessionLabel}</p>
                </div>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-6 leading-relaxed">
            تعديل الاسم أو كلمة المرور يعتمد على واجهات الـ API في الخادم. حالياً تُعرض البيانات
            المحفوظة بعد تسجيل الدخول.
          </p>
        </div>

        <WhatsAppSettingsCard />

        <h2 className="text-lg font-bold text-gray-900 mb-4">أنشطتي</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/my-properties"
            className="card p-5 flex items-center gap-4 hover:ring-2 hover:ring-gold-200 transition-all"
          >
            <div className="p-3 bg-amber-50 rounded-lg">
              <ListChecks className="w-6 h-6 text-amber-700" />
            </div>
            <div>
              <p className="font-bold text-gray-900">عقاراتي</p>
              <p className="text-sm text-gray-600">تعديل أو حذف إعلاناتك</p>
            </div>
          </Link>

          <Link
            to="/inquiries"
            className="card p-5 flex items-center gap-4 hover:ring-2 hover:ring-gold-200 transition-all"
          >
            <div className="p-3 bg-blue-50 rounded-lg">
              <Inbox className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="font-bold text-gray-900">طلبات التواصل</p>
              <p className="text-sm text-gray-600">
                {isAdmin() ? 'كل الطلبات على الموقع' : 'الطلبات الواردة على عقاراتك'}
              </p>
            </div>
          </Link>

          <Link
            to="/favorites"
            className="card p-5 flex items-center gap-4 hover:ring-2 hover:ring-gold-200 transition-all"
          >
            <div className="p-3 bg-red-50 rounded-lg">
              <Heart className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <p className="font-bold text-gray-900">المفضلة</p>
              <p className="text-sm text-gray-600">العقارات التي حفظتها</p>
            </div>
          </Link>

          <Link
            to="/properties/new"
            className="card p-5 flex items-center gap-4 hover:ring-2 hover:ring-gold-200 transition-all"
          >
            <div className="p-3 bg-green-50 rounded-lg">
              <PlusCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="font-bold text-gray-900">إضافة عقار</p>
              <p className="text-sm text-gray-600">أضف إعلاناً جديداً</p>
            </div>
          </Link>

          <Link
            to="/properties"
            className="card p-5 flex items-center gap-4 hover:ring-2 hover:ring-gold-200 transition-all sm:col-span-2"
          >
            <div className="p-3 bg-gold-50 rounded-lg">
              <Building2 className="w-6 h-6 text-gold-600" />
            </div>
            <div>
              <p className="font-bold text-gray-900">تصفح العقارات</p>
              <p className="text-sm text-gray-600">استكشف كل الإعلانات</p>
            </div>
          </Link>
        </div>

        {isAdmin() && (
          <div className="mt-8">
            <Link to="/admin" className="btn-outline inline-flex items-center gap-2">
              <Shield className="w-5 h-5" />
              الانتقال إلى لوحة الإدارة
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
