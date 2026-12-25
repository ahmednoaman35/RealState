import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Shield,
  Building2,
  ExternalLink,
  LayoutDashboard,
  Users,
  Briefcase,
  CircleDot,
  BadgeCheck,
  UserPlus,
} from 'lucide-react';
import { propertyService } from '@/services/propertyService';
import { adminService } from '@/services/adminService';
import type { AdminDashboardStats, Property } from '@/types';
import toast from 'react-hot-toast';

const createBrokerSchema = z
  .object({
    firstName: z.string().min(2, 'الاسم الأول يجب أن يكون حرفين على الأقل'),
    lastName: z.string().min(2, 'اسم العائلة يجب أن يكون حرفين على الأقل'),
    email: z.string().email('بريد إلكتروني غير صالح'),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^(\+20|0)?1[0125][0-9]{8}$/, 'رقم الموبايل غير صالح، مثال: 01012345678'),
    password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'كلمات المرور غير متطابقة',
    path: ['confirmPassword'],
  });

type CreateBrokerForm = z.infer<typeof createBrokerSchema>;

function formatCount(n: number): string {
  return new Intl.NumberFormat('ar-EG').format(n);
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [recent, setRecent] = useState<Property[]>([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [creatingBroker, setCreatingBroker] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateBrokerForm>({
    resolver: zodResolver(createBrokerSchema),
  });

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await adminService.getDashboard();
      setStats(data);
    } catch {
      toast.error('تعذّر تحميل إحصائيات لوحة التحكم');
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadRecent = async () => {
      setRecentLoading(true);
      try {
        const page = await propertyService.getAll({
          pageNumber: 1,
          pageSize: 8,
          sortDescending: true,
        });
        if (!cancelled) setRecent(page.data);
      } catch {
        if (!cancelled) toast.error('تعذّر تحميل أحدث العقارات');
      } finally {
        if (!cancelled) setRecentLoading(false);
      }
    };

    void loadStats();
    void loadRecent();
    return () => {
      cancelled = true;
    };
  }, [loadStats]);

  const onCreateBroker = async (data: CreateBrokerForm) => {
    setCreatingBroker(true);
    try {
      await adminService.createBroker({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        phoneNumber: data.phoneNumber,
      });
      toast.success('تم إنشاء حساب الوسيط بنجاح');
      reset();
      void loadStats();
    } catch {
      // interceptor
    } finally {
      setCreatingBroker(false);
    }
  };

  const statItems: {
    key: keyof AdminDashboardStats;
    label: string;
    icon: typeof Users;
  }[] = [
    { key: 'totalUsers', label: 'إجمالي المستخدمين', icon: Users },
    { key: 'totalProperties', label: 'إجمالي العقارات', icon: Building2 },
    { key: 'totalBrokers', label: 'الوسطاء / السماسرة', icon: Briefcase },
    { key: 'activeProperties', label: 'عقارات نشطة', icon: CircleDot },
    { key: 'soldProperties', label: 'عقارات مباعة', icon: BadgeCheck },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-white to-stone-50 py-10">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-10 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-gold-200/80 bg-white p-3 shadow-sm">
              <LayoutDashboard className="h-9 w-9 text-gold-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-stone-900">لوحة التحكم</h1>
              <p className="mt-1 text-stone-600">Plan B — نظرة شاملة من الـ API الإداري</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-gold-200/60 bg-gold-50/80 px-4 py-2">
            <Shield className="h-5 w-5 text-gold-700" />
            <span className="text-sm font-semibold text-gold-900">مسؤول</span>
          </div>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {statItems.map(({ key, label, icon: Icon }) => (
            <div
              key={key}
              className="relative overflow-hidden rounded-2xl border border-gold-100 bg-white p-5 shadow-sm transition hover:border-gold-200 hover:shadow-md"
            >
              <div className="pointer-events-none absolute -left-6 -top-6 h-24 w-24 rounded-full bg-gold-100/40" />
              <div className="relative flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-100 to-gold-50">
                  <Icon className="h-6 w-6 text-gold-700" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-stone-600">{label}</p>
                  <p className="mt-2 text-3xl font-bold tabular-nums text-stone-900">
                    {statsLoading ? (
                      <span className="inline-block h-8 w-14 animate-pulse rounded bg-stone-200" />
                    ) : stats ? (
                      formatCount(stats[key])
                    ) : (
                      '—'
                    )}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-10 rounded-2xl border border-gold-100/90 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-gold-100 to-gold-50">
              <UserPlus className="h-6 w-6 text-gold-700" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-stone-900">إضافة وسيط جديد</h2>
              <p className="text-sm text-stone-600">إنشاء حساب وسيط من لوحة الإدارة</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onCreateBroker)} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700">الاسم الأول</label>
              <input type="text" {...register('firstName')} className="input-field" placeholder="أحمد" />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
              )}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700">اسم العائلة</label>
              <input type="text" {...register('lastName')} className="input-field" placeholder="محمد" />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
              )}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700">البريد الإلكتروني</label>
              <input
                type="email"
                {...register('email')}
                className="input-field"
                placeholder="broker@example.com"
                dir="ltr"
              />
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700">
                رقم الموبايل (واتساب)
              </label>
              <input
                type="tel"
                {...register('phoneNumber')}
                className="input-field"
                placeholder="01xxxxxxxxx"
                dir="ltr"
              />
              {errors.phoneNumber && (
                <p className="mt-1 text-sm text-red-600">{errors.phoneNumber.message}</p>
              )}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700">كلمة المرور</label>
              <input
                type="password"
                {...register('password')}
                className="input-field"
                placeholder="••••••••"
                dir="ltr"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700">تأكيد كلمة المرور</label>
              <input
                type="password"
                {...register('confirmPassword')}
                className="input-field"
                placeholder="••••••••"
                dir="ltr"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={creatingBroker} className="btn-primary disabled:opacity-60">
                {creatingBroker ? 'جاري الإنشاء…' : 'إنشاء حساب الوسيط'}
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl border border-gold-100/90 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-stone-900">أحدث العقارات</h2>
            <Link
              to="/properties"
              className="btn-outline inline-flex items-center gap-2 text-sm !py-2 !px-4"
            >
              كل العقارات
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>

          {recentLoading ? (
            <div className="flex justify-center py-14">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-gold-200 border-t-gold-600" />
            </div>
          ) : recent.length === 0 ? (
            <p className="py-10 text-center text-stone-600">لا توجد عقارات لعرضها.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-right text-stone-500">
                    <th className="px-2 py-3 font-medium">العنوان</th>
                    <th className="px-2 py-3 font-medium">المدينة</th>
                    <th className="px-2 py-3 font-medium">السعر</th>
                    <th className="w-24 px-2 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {recent.map((p) => (
                    <tr key={p.id} className="border-b border-stone-100 transition hover:bg-gold-50/40">
                      <td className="max-w-[200px] truncate px-2 py-3 font-medium text-stone-900">
                        {p.title}
                      </td>
                      <td className="px-2 py-3 text-stone-700">{p.city}</td>
                      <td className="whitespace-nowrap px-2 py-3 text-stone-800">
                        {new Intl.NumberFormat('ar-EG', {
                          style: 'currency',
                          currency: 'EGP',
                          maximumFractionDigits: 0,
                        }).format(p.price)}
                      </td>
                      <td className="px-2 py-3">
                        <Link
                          to={`/properties/${p.id}`}
                          className="font-medium text-gold-700 hover:text-gold-800 hover:underline"
                        >
                          عرض
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
