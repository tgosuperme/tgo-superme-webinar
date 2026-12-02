/**
 * Pabbly Connect: the fulfilment hand-off, fired from the Razorpay webhook
 * only. It also carries the Meta match keys, because this is the one place
 * an unhashed record of the sale exists. Never throws; the caller still
 * returns 200 so Razorpay does not retry and double-count.
 *
 * Every key is present on every call, empty where unknown: Pabbly builds its
 * field map from the first payload it sees. Never remove a mapped key.
 */

export const pabblyReady = () => Boolean(process.env.PABBLY_WEBHOOK_URL);

export type PabblyPurchase = {
  leadId: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  email: string;
  paymentEmail: string;
  phone: string;
  city: string;
  dialCode: string;
  countryCode: string;
  fbc: string;
  fbp: string;
  clientIp: string;
  clientUserAgent: string;
  externalId: string;
  eventSourceUrl: string;
  amount: number;
  isTest: boolean;
  purchaseEventId: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  fbclid: string;
  referrer: string;
  landingUrl: string;
  paymentId: string;
  orderId: string;
  currency: string;
  product: string;
  occupation: string;
  eventDate: string;
  startTime: string;
  whatsappGroupUrl: string;
};

const s = (v: unknown) => (v == null ? '' : String(v));

const RECORD_TYPE = 'purchase';

export async function sendPabblyPurchase(p: PabblyPurchase): Promise<{ ok: boolean; status: number }> {
  const url = process.env.PABBLY_WEBHOOK_URL ?? '';
  if (!url) return { ok: false, status: 0 };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        lead_id: s(p.leadId),
        created_at: s(p.createdAt),
        first_name: s(p.firstName),
        last_name: s(p.lastName),
        email: s(p.email),
        payment_email: s(p.paymentEmail),
        phone: s(p.phone),
        city: s(p.city),
        dial_code: s(p.dialCode),
        country_code: s(p.countryCode),
        type: RECORD_TYPE,
        fbc: s(p.fbc),
        fbp: s(p.fbp),
        client_ip_address: s(p.clientIp),
        client_user_agent: s(p.clientUserAgent),
        external_id: s(p.externalId),
        event_source_url: s(p.eventSourceUrl),
        amount: p.amount,
        /* A real boolean: a Pabbly router treats the string "false" as true. */
        is_test: Boolean(p.isTest),
        purchase_event_id: s(p.purchaseEventId),
        utm_source: s(p.utmSource),
        utm_medium: s(p.utmMedium),
        utm_campaign: s(p.utmCampaign),
        utm_content: s(p.utmContent),
        utm_term: s(p.utmTerm),
        fbclid: s(p.fbclid),
        referrer: s(p.referrer),
        landing_url: s(p.landingUrl),
        event: RECORD_TYPE,
        payment_id: s(p.paymentId),
        order_id: s(p.orderId),
        name: `${s(p.firstName)} ${s(p.lastName)}`.trim(),
        currency: s(p.currency),
        product: s(p.product),
        occupation: s(p.occupation),
        event_date: s(p.eventDate),
        start_time: s(p.startTime),
        whatsapp_group_url: s(p.whatsappGroupUrl),
      }),
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}
