'use client';

/* GA4 recommended ecommerce names only, with value and currency. Failures are
   swallowed: analytics never throws into a click. */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export type Ga4Item = { item_id: string; item_name: string; price: number; quantity: number };

type Money = { value: number; currency: string; items?: Ga4Item[] };

function send(name: string, params: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params);
      return;
    }
    /* gtag.js not loaded yet: queue exactly as gtag would (the `arguments`
       object) so the tag replays it on init instead of losing it. */
    window.dataLayer = window.dataLayer || [];
    function gtagShim() {
      // eslint-disable-next-line prefer-rest-params
      (window.dataLayer as unknown[]).push(arguments);
    }
    (gtagShim as (...args: unknown[]) => void)('event', name, params);
  } catch {
    /* never throw into a click */
  }
}

const money = (m: Money) => ({ value: m.value, currency: m.currency, ...(m.items && { items: m.items }) });

export const ga4ViewItem = (m: Money) => send('view_item', money(m));
export const ga4AddToCart = (m: Money) => send('add_to_cart', money(m));
export const ga4BeginCheckout = (m: Money) => send('begin_checkout', money(m));
export const ga4AddPaymentInfo = (m: Money) => send('add_payment_info', money(m));
export const ga4Purchase = (m: Money & { transactionId: string }) =>
  send('purchase', { transaction_id: m.transactionId, ...money(m) });

/* Purchase keys are durable per transaction id; everything else is once per
   SESSION so returning visitors still feed retargeting. Deliberately no gtag
   check here: Meta events fire inside these callbacks and must never depend
   on GA4 being installed. */
export function once(key: string, fire: () => void) {
  if (typeof window === 'undefined') return;
  const durable = key.startsWith('purchase_');
  const k = `sm_ga4_${key}`;
  try {
    const store = durable ? window.localStorage : window.sessionStorage;
    if (store.getItem(k)) return;
    store.setItem(k, '1');
  } catch {
    /* private mode: fire anyway */
  }
  fire();
}
