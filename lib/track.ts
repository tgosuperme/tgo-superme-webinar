'use client';

import { CURRENCY, PRICE_EUR, WORKSHOP_NAME } from '@/app/_landing/offer';
import { collectSignals } from '@/lib/client-signals';
import type { SendableEvent } from '@/lib/meta-capi';
import {
  ga4AddPaymentInfo,
  ga4AddToCart,
  ga4BeginCheckout,
  ga4Purchase,
  ga4ViewItem,
  once,
  type Ga4Item,
} from '@/lib/ga4';

/* The one place a page records something: Meta by its standard name through
   the CAPI route, GA4 by its recommended name. */

const ITEM: Ga4Item = { item_id: 'superme-webinar-ecrans', item_name: WORKSHOP_NAME, price: PRICE_EUR, quantity: 1 };
const money = { value: PRICE_EUR, currency: CURRENCY, items: [ITEM] };

type Person = {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  country?: string;
  occupation?: string;
};

function capi(eventName: SendableEvent, person: Person = {}) {
  try {
    void fetch('/api/meta/event', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ eventName, ...collectSignals(), ...person }),
      keepalive: true,
    });
  } catch {
    /* ignore */
  }
}

/* Landing view, once per session. */
export function trackViewItem() {
  once('view_item', () => {
    capi('ViewContent');
    ga4ViewItem(money);
  });
}

/* Checkout ARRIVAL, fired from the checkout mount, never from landing CTA
   clicks: the page has six CTAs and a click is not an arrival. */
export function trackCheckoutArrival() {
  capi('AddToCart');
  ga4AddToCart(money);
  ga4BeginCheckout(money);
}

/* The pay tap, details valid, sheet about to open. Never on page load. */
export function trackInitiateCheckout(person: Person) {
  capi('InitiateCheckout', person);
  /* Segment label on the same step, its own call so the event ids differ. */
  if (person.occupation === 'working_professional') capi('QualifiedLead', person);
  ga4AddPaymentInfo({ value: PRICE_EUR, currency: CURRENCY });
}

/* GA4 only, keyed on the Stripe session id the webhook also uses. Meta's Purchase comes from the webhook. */
export function trackPurchase(transactionId: string) {
  once(`purchase_${transactionId}`, () => ga4Purchase({ transactionId, ...money }));
}
