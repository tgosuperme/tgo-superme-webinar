import crypto from 'crypto';

/**
 * Meta Conversions API primitives.
 *
 * Classification hygiene (funnel-commerce §1): this offer sells against a
 * child's behaviour and a psychologist runs it, so treat it as
 * health-adjacent. A restricted classification binds at the root domain
 * (mysuperme.com) and does not cleanly reverse. Two surfaces are owned here:
 *   custom_data: value, currency, order_id, occupation. Nothing descriptive:
 *     no content_name, no product string, no UTM, no fbclid. It is unhashed
 *     and it is read.
 *   event_source_url: reduced to the origin, server-side.
 * user_data stays maximal: it is hashed and declares nothing about the offer.
 */

export function originOnly(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
}

export type StandardEvent = 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase';

/* Fires beside InitiateCheckout for one checkout answer only. Costs one AEM
   slot on iOS. The name carries no condition word. */
export type CustomEvent = 'QualifiedLead';

export type SendableEvent = StandardEvent | CustomEvent;

/* The one descriptive value allowed into custom_data. A new member gets the
   same review these two got. */
export type Occupation = 'working_professional' | 'homemaker';

export const OCCUPATIONS: Occupation[] = ['working_professional', 'homemaker'];

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/* Meta's normalisation. Empty in, undefined out: a hash of '' would match
   every other empty field. */
export function hashEmail(v: string) {
  const s = v.trim().toLowerCase();
  return s ? sha256Hex(s) : undefined;
}
export function hashPhone(v: string) {
  const s = v.replace(/\D/g, '');
  return s ? sha256Hex(s) : undefined;
}
export function hashName(v: string) {
  const s = v.trim().toLowerCase();
  return s ? sha256Hex(s) : undefined;
}
export function hashCountry(v: string) {
  const s = v.trim().toLowerCase();
  return s ? sha256Hex(s) : undefined;
}
/* Accents are folded before stripping, so "Besançon" and "besancon" hash the
   same, as Meta's own normalisation expects. */
export function hashCity(v: string) {
  const s = v
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  return s ? sha256Hex(s) : undefined;
}

export type UserSignals = {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  country?: string;
  city?: string;
  externalId?: string;
  fbc?: string;
  fbp?: string;
  clientIp?: string;
  clientUserAgent?: string;
};

function buildUserData(u: UserSignals) {
  return {
    ...(u.email && { em: [hashEmail(u.email)!] }),
    ...(u.phone && { ph: [hashPhone(u.phone)!] }),
    ...(u.firstName && { fn: [hashName(u.firstName)!] }),
    ...(u.lastName && { ln: [hashName(u.lastName)!] }),
    ...(u.country && { country: [hashCountry(u.country)!] }),
    ...(u.city && hashCity(u.city) && { ct: [hashCity(u.city)!] }),
    ...(u.externalId && { external_id: [sha256Hex(u.externalId)] }),
    ...(u.fbc && { fbc: u.fbc }),
    ...(u.fbp && { fbp: u.fbp }),
    ...(u.clientIp && { client_ip_address: u.clientIp }),
    ...(u.clientUserAgent && { client_user_agent: u.clientUserAgent }),
  };
}

/* Never throws: a failed analytics call must not fail a payment or a page. */
export async function sendCapiEvent(params: {
  pixelId: string;
  accessToken: string;
  eventName: SendableEvent;
  eventId: string;
  eventSourceUrl: string;
  user: UserSignals;
  value: number;
  currency: string;
  orderId?: string;
  occupation?: Occupation;
  testEventCode?: string;
}): Promise<{ ok: boolean; status: number; body: unknown }> {
  const body = {
    data: [
      {
        event_name: params.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: params.eventId,
        event_source_url: originOnly(params.eventSourceUrl),
        action_source: 'website',
        user_data: buildUserData(params.user),
        custom_data: {
          currency: params.currency,
          value: params.value,
          ...(params.orderId && { order_id: params.orderId }),
          ...(params.occupation && { occupation: params.occupation }),
        },
      },
    ],
    ...(params.testEventCode && { test_event_code: params.testEventCode }),
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${params.pixelId}/events?access_token=${params.accessToken}`,
      { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) },
    );
    return { ok: res.ok, status: res.status, body: await res.json() };
  } catch (e) {
    return { ok: false, status: 0, body: String(e) };
  }
}
