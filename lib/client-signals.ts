'use client';

import { ATTR_COOKIE, readAttrCookie } from '@/lib/attribution-edge';
import { readAttribution } from '@/lib/attribution';

const EXTERNAL_ID_KEY = 'sm_external_id';

export function getOrCreateExternalId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = localStorage.getItem(EXTERNAL_ID_KEY);
    if (existing) return existing;
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(EXTERNAL_ID_KEY, id);
    return id;
  } catch {
    return '';
  }
}

export function readCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  if (!m) return '';
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return m[1];
  }
}

/* Meta's format: fb.1.<timestamp>.<fbclid>, written as the pixel would. */
export function captureFbclid(): void {
  if (typeof window === 'undefined') return;
  const fbclid = new URLSearchParams(window.location.search).get('fbclid');
  if (!fbclid || readCookie('_fbc')) return;
  document.cookie = `_fbc=fb.1.${Date.now()}.${fbclid}; path=/; max-age=${60 * 60 * 24 * 90}; SameSite=Lax`;
}

/* localStorage first, the edge cookie when storage was blocked. */
function attribution() {
  const local = readAttribution();
  if (local.landingUrl || local.utmSource || local.fbclid) return local;
  return { ...local, ...readAttrCookie(readCookie(ATTR_COOKIE)) };
}

/* `_ga` is GA1.1.<id>.<ts>; GA4 wants "<id>.<ts>". */
export function readGaClientId(): string {
  const parts = readCookie('_ga').split('.');
  return parts.length >= 4 ? `${parts[2]}.${parts[3]}` : '';
}

/* No IP or user agent here: the server reads both from request headers. */
export function collectSignals() {
  const a = attribution();
  const pick = (v: string | undefined) => v || undefined;
  return {
    externalId: getOrCreateExternalId(),
    gaClientId: readGaClientId(),
    fbc: readCookie('_fbc') || undefined,
    fbp: readCookie('_fbp') || undefined,
    eventSourceUrl: typeof window !== 'undefined' ? window.location.href : '',
    utm: {
      source: pick(a.utmSource),
      medium: pick(a.utmMedium),
      campaign: pick(a.utmCampaign),
      content: pick(a.utmContent),
      term: pick(a.utmTerm),
    },
    fbclid: a.fbclid ?? '',
    referrer: a.referrer ?? '',
    landingUrl: a.landingUrl ?? '',
  };
}
