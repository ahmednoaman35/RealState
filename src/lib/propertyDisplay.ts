import type { Property } from '@/types';

function readString(obj: Record<string, unknown>, camelKey: string): string | undefined {
  const pascal = camelKey.charAt(0).toUpperCase() + camelKey.slice(1);
  for (const key of [camelKey, pascal]) {
    const v = obj[key];
    if (typeof v === 'string') {
      const t = v.trim();
      if (t) return t;
    }
  }
  return undefined;
}

function isSwaggerPlaceholder(s: string): boolean {
  return /^string(\s+string)?$/i.test(s.trim()) || s.trim().toLowerCase() === 'string';
}

/**
 * يبني اسم المالك من الحقول الشائعة في ASP.NET (ownerName، الاسم الأول/الأخير، كائن owner).
 */
export function getPropertyOwnerDisplay(property: Property): string {
  const o = property as unknown as Record<string, unknown>;

  const first =
    readString(o, 'ownerFirstName') ??
    readString(o, 'userFirstName') ??
    readString(o, 'sellerFirstName');
  const last =
    readString(o, 'ownerLastName') ??
    readString(o, 'userLastName') ??
    readString(o, 'sellerLastName');

  let fromNested = '';
  const owner = o.owner;
  if (owner && typeof owner === 'object') {
    const n = owner as Record<string, unknown>;
    const nf = readString(n, 'firstName') ?? readString(n, 'FirstName');
    const nl = readString(n, 'lastName') ?? readString(n, 'LastName');
    const full = readString(n, 'fullName') ?? readString(n, 'FullName');
    if (full && !isSwaggerPlaceholder(full)) fromNested = full;
    else if (nf || nl) {
      const joined = [nf, nl].filter(Boolean).join(' ').trim();
      if (joined && !isSwaggerPlaceholder(joined)) fromNested = joined;
    }
  }

  const fromParts = [first, last].filter(Boolean).join(' ').trim();
  if (fromParts && !isSwaggerPlaceholder(fromParts)) return fromParts;
  if (fromNested) return fromNested;

  const userName = readString(o, 'userName') ?? readString(o, 'UserName');
  if (userName && !isSwaggerPlaceholder(userName)) return userName;

  const direct = readString(o, 'ownerName') ?? readString(o, 'OwnerName');
  if (direct && !isSwaggerPlaceholder(direct)) return direct;

  const fallback = typeof property.ownerName === 'string' ? property.ownerName.trim() : '';
  if (fallback && !isSwaggerPlaceholder(fallback)) return fallback;

  return '';
}
