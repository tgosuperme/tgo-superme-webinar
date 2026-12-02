import { CURRENCY, PRICE_CENTS, PRICE_EUR, WORKSHOP_NAME } from '@/app/_landing/offer';

/* No hardcoded fallback: the serving host is not known yet. The trailing
   slash is stripped because the webhook appends /checkout to it. */
export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');

if (!SITE_ORIGIN && typeof window === 'undefined') {
  console.error('[config] NEXT_PUBLIC_SITE_URL is not set: server-side events will carry no event_source_url');
}

export const CHECKOUT_CONFIG = {
  amount: PRICE_EUR,
  amountMinor: PRICE_CENTS,
  currency: CURRENCY,
  /* GA4 item name and the Pabbly `product` column only. Never sent to Meta. */
  contentName: WORKSHOP_NAME,
  itemId: 'superme-webinar-ecrans',
  /* Written into the session metadata `kind` by /api/checkout and matched by
     the webhook, which ignores every other payment on SuperMe's Stripe
     account (it also runs their other products). */
  orderKind: 'superme_webinar_ecrans',
  merchantName: 'SuperMe',
  fallbackEventSourceUrl: SITE_ORIGIN,
  meta: {
    pixelId: process.env.META_PIXEL_ID ?? '',
    accessToken: process.env.META_CAPI_ACCESS_TOKEN ?? '',
    testEventCode: process.env.META_CAPI_TEST_EVENT_CODE ?? '',
  },
  stripe: {
    /* Developers > Webhooks > the endpoint's signing secret (whsec_), not the API key. */
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
  },
} as const;

export const capiReady = () => Boolean(CHECKOUT_CONFIG.meta.pixelId && CHECKOUT_CONFIG.meta.accessToken);

export const isTestMode = () =>
  (process.env.STRIPE_SECRET_KEY ?? '').trim().startsWith('sk_test_') || Boolean(CHECKOUT_CONFIG.meta.testEventCode);
