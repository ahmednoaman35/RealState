import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';

const TITLES: Record<string, string> = {
  '/login': 'تسجيل الدخول',
  '/register': 'إنشاء حساب',
  '/properties': 'العقارات',
  '/properties/new': 'إضافة عقار',
  '/my-properties': 'عقاراتي',
  '/inquiries': 'طلبات التواصل',
  '/favorites': 'المفضلة',
  '/profile': 'حسابي',
  '/admin': 'لوحة التحكم',
};

export function setPageTitle(title?: string) {
  document.title = title ? `${title} — Plan B` : 'Plan B — عقارات';
}

/** ما يحدث عند التنقل أو تغيّر المستخدم، بدون أي عناصر ظاهرة. */
export default function PageEffects() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const { isAuthenticated, user, logout } = useAuthStore();
  const email = user?.email;
  const expiresAt = user?.expiresAt;

  useEffect(() => {
    setPageTitle(TITLES[pathname]);
    // Going back keeps the place the browser restores
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  useEffect(() => {
    const { load, clear } = useFavoritesStore.getState();
    clear();
    if (!isAuthenticated) return;
    if (expiresAt && Date.parse(expiresAt) < Date.now()) logout();
    else void load();
  }, [isAuthenticated, email, expiresAt, logout]);

  return null;
}
