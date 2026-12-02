/**
 * Reads the buyer context back out of a Stripe Checkout Session's metadata.
 *
 * /api/checkout writes ONE KEY PER FIELD plus three small packJsonNote bundles
 * (cust, meta, utm), so an oversized value can only ever cost its own field.
 * Email, phone, timestamp, payment id, order id and amount are not carried:
 * the webhook payload already has them.
 */

export type OrderContext = {
  firstName: string;
  lastName: string;
  city: string;
  /* "+33", kept apart because +1 and +91 both start with 1 and the code cannot
     be recovered from a full E.164 number afterwards. */
  dialCode: string;
  country: string;
  occupation: string;
  externalId: string;
  gaCid: string;
  fbc: string;
  fbp: string;
  clientIp: string;
  clientUserAgent: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  fbclid: string;
  referrer: string;
  landingUrl: string;
};

const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v));

function readBundle(raw: unknown): Record<string, string> {
  const s = str(raw);
  if (!s) return {};
  try {
    const parsed = JSON.parse(s) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as Record<string, string>;
  } catch {
    /* costs this bundle's fields, never the rest */
  }
  return {};
}

export function readOrderContext(notes: Record<string, unknown>): OrderContext {
  const cust = readBundle(notes.cust);
  const meta = readBundle(notes.meta);
  const utm = readBundle(notes.utm);

  return {
    firstName: str(cust.fn),
    lastName: str(cust.ln),
    city: str(cust.ct),
    dialCode: str(cust.dl),
    country: str(cust.co),
    occupation: str(meta.oc),
    externalId: str(meta.xid),
    gaCid: str(meta.ga),
    fbc: str(notes.fbc),
    fbp: str(notes.fbp),
    clientIp: str(notes.ip),
    clientUserAgent: str(notes.ua),
    utmSource: str(utm.s),
    utmMedium: str(utm.m),
    utmCampaign: str(utm.c),
    utmContent: str(utm.n),
    utmTerm: str(utm.t),
    fbclid: str(notes.clid),
    referrer: str(notes.ref),
    landingUrl: str(notes.lp),
  };
}
