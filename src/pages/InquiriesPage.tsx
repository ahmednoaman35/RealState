import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Inbox, Mail, MessageCircle, Phone, User } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { inquiryService } from '@/services/inquiryService';
import { useAuthStore } from '@/store/authStore';
import type { Inquiry, PagedResponse } from '@/types';

const PAGE_SIZE = 10;

/** الخادم يحفظ التواريخ بتوقيت UTC ويرسلها بدون علامة المنطقة الزمنية. */
function formatUtc(value: string): string {
  const date = new Date(/(Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? '—' : format(date, 'dd MMMM yyyy — hh:mm a', { locale: ar });
}

export default function InquiriesPage() {
  const admin = useAuthStore((s) => s.isAdmin());
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<PagedResponse<Inquiry> | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const request = admin
      ? inquiryService.getAllInquiriesAdmin(page, PAGE_SIZE)
      : inquiryService.getReceived(page, PAGE_SIZE);
    request
      .then((r) => {
        if (!cancelled) setResult(r);
      })
      .catch(() => {
        // Error message shown by API interceptor
        if (!cancelled) setResult(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [admin, page, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-gold-100 p-3">
          <Inbox className="h-8 w-8 text-gold-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">طلبات التواصل</h1>
          <p className="text-gray-600">
            {admin ? 'كل الطلبات المرسلة على عقارات الموقع' : 'الطلبات الواردة على عقاراتك'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-gold-600 border-t-transparent" />
        </div>
      ) : !result ? (
        <div className="card p-10 text-center">
          <p className="mb-4 text-gray-600">تعذّر تحميل الطلبات.</p>
          <button type="button" onClick={retry} className="btn-secondary">
            إعادة المحاولة
          </button>
        </div>
      ) : result.data.length === 0 ? (
        <div className="card p-10 text-center">
          <Inbox className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <h2 className="mb-2 text-xl font-bold text-gray-900">لا توجد طلبات حتى الآن</h2>
          <p className="text-gray-600">عندما يرسل أحد طلب تواصل أو معاينة سيظهر هنا.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {result.data.map((q) => (
            <li key={q.id} className="card p-5">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <Link
                  to={`/properties/${q.propertyId}`}
                  className="min-w-0 break-words text-lg font-bold text-gold-700 hover:underline"
                >
                  {q.propertyTitle}
                </Link>
                <span className="text-sm text-gray-500">{formatUtc(q.createdAt)}</span>
              </div>

              <p className="mb-4 whitespace-pre-line break-words text-gray-800">{q.message}</p>

              <div className="mb-4 grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <User className="h-4 w-4 shrink-0 text-gray-400" />
                  {q.userName}
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-gray-400" />
                  الموعد المفضل: {formatUtc(q.preferredContactDate)}
                </p>
                <a href={`tel:${q.contactPhone}`} className="flex items-center gap-2 hover:underline">
                  <Phone className="h-4 w-4 shrink-0 text-gray-400" />
                  <bdi dir="ltr">{q.contactPhone}</bdi>
                </a>
                <a
                  href={`mailto:${q.contactEmail}`}
                  className="flex items-center gap-2 break-all hover:underline"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gray-400" />
                  <bdi dir="ltr">{q.contactEmail}</bdi>
                </a>
              </div>

              {q.replyWhatsAppUrl && (
                <a
                  href={q.replyWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-800"
                >
                  <MessageCircle className="h-4 w-4" />
                  رد عبر واتساب
                </a>
              )}
            </li>
          ))}
        </ul>
      )}

      {result && result.totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          <button
            type="button"
            disabled={loading || page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-secondary disabled:opacity-40"
          >
            السابق
          </button>
          <span className="flex items-center px-4 text-gray-700">
            صفحة {page} من {result.totalPages}
          </span>
          <button
            type="button"
            disabled={loading || page >= result.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-secondary disabled:opacity-40"
          >
            التالي
          </button>
        </div>
      )}
    </div>
  );
}
