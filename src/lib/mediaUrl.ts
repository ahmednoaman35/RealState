const PLACEHOLDER = 'https://via.placeholder.com/400x300?text=No+Image';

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
  if (!pathOrUrl || !String(pathOrUrl).trim()) return PLACEHOLDER;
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
  if (!origin) return PLACEHOLDER;
  return `${origin}${path}`;
}
