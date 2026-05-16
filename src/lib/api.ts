import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:57900/api';

/** ASP.NET validation (`errors` as object) or string arrays; returns a single message or null. */
function formatValidationErrors(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const errors = (data as { errors?: unknown }).errors;
  if (errors == null) return null;
  if (Array.isArray(errors)) {
    const strings = errors.filter((e): e is string => typeof e === 'string');
    return strings.length ? strings.join(', ') : null;
  }
  if (typeof errors === 'object') {
    const parts: string[] = [];
    for (const msgs of Object.values(errors as Record<string, unknown>)) {
      if (Array.isArray(msgs)) {
        parts.push(...msgs.filter((m): m is string => typeof m === 'string'));
      } else if (typeof msgs === 'string') {
        parts.push(msgs);
      }
    }
    return parts.length ? parts.join(', ') : null;
  }
  return null;
}

function requestHadAuthorization(config: InternalAxiosRequestConfig | undefined): boolean {
  if (!config?.headers) return false;
  const h = config.headers;
  const auth = typeof h.get === 'function' ? h.get('Authorization') : (h as { Authorization?: string }).Authorization;
  return typeof auth === 'string' && auth.length > 0;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    // Default JSON Content-Type breaks multipart: server must receive boundary; let the browser set it.
    if (config.data instanceof FormData && config.headers) {
      const h = config.headers;
      if (typeof h.delete === 'function') {
        h.delete('Content-Type');
      } else {
        delete (h as Record<string, unknown>)['Content-Type'];
      }
    }
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      
      if (status === 401) {
        if (requestHadAuthorization(error.config)) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          toast.error('انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى');
        } else {
          const msg =
            formatValidationErrors(data) ||
            (typeof data === 'object' && data && 'message' in data && typeof (data as { message?: string }).message === 'string'
              ? (data as { message: string }).message
              : null) ||
            'بيانات الدخول غير صحيحة';
          toast.error(msg);
        }
      } else if (status === 403) {
        toast.error('ليس لديك صلاحية للوصول إلى هذا المورد');
      } else if (status === 404) {
        toast.error(data.message || 'المورد غير موجود');
      } else if (status === 400) {
        const errorMessage =
          formatValidationErrors(data) ||
          (typeof data?.message === 'string' ? data.message : null) ||
          (typeof data?.title === 'string' ? data.title : null) ||
          'بيانات غير صالحة';
        toast.error(errorMessage);
      } else if (status >= 500) {
        toast.error('حدث خطأ في الخادم. يرجى المحاولة لاحقاً');
      }
    } else if (error.request) {
      toast.error('فشل الاتصال بالخادم. تحقق من اتصال الإنترنت');
    } else {
      toast.error('حدث خطأ غير متوقع');
    }
    
    return Promise.reject(error);
  }
);

export default api;
