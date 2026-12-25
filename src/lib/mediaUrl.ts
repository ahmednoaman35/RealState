/** تُعرض محلياً عند عدم وجود صورة أو فشل تحميلها */
export const IMAGE_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e7e5e4"/><g fill="none" stroke="#a8a29e" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M140 160l60-50 60 50v60H140z"/><path d="M185 220v-35h30v35"/></g></svg>'
  );

/** Where static uploads are served (same host as API, usually without /api). */
function getStaticOrigin(): string {
  const media = import.meta.env.VITE_MEDIA_ORIGIN;
  if (media && typeof media === 'string' && media.trim()) {
    return media.trim().replace(/\/$/, '');
  }
  const api = import.meta.env.VITE_API_URL || '';
  if (api.startsWith('http://') || api.startsWith('https://')) {
    const trimmed = api.replace(/\/$/, '');
    return trimmed.replace(/\/api\/?$/i, '') || trimmed;
  }
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}

/** API returns paths like `/properties/{id}.jpg` — resolve for <img src>. */
export function resolvePropertyImageUrl(pathOrUrl: string | undefined | null): string {
  if (!pathOrUrl || !String(pathOrUrl).trim()) return IMAGE_PLACEHOLDER;
  const s = String(pathOrUrl).trim();
  if (
    s.startsWith('http://') ||
    s.startsWith('https://') ||
    s.startsWith('data:') ||
    s.startsWith('blob:')
  ) {
    return s;
  }
  const origin = getStaticOrigin();
  const path = s.startsWith('/') ? s : `/${s}`;
  if (!origin) return IMAGE_PLACEHOLDER;
  return `${origin}${path}`;
}
