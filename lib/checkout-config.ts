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
  /* Written into notes.kind by create-order and matched by the webhook, which
     ignores every other payment on the Razorpay account. */
  orderKind: 'superme_webinar_ecrans',
  receiptPrefix: 'smw_',
  merchantName: 'SuperMe',
  fallbackEventSourceUrl: SITE_ORIGIN,
  meta: {
    pixelId: process.env.META_PIXEL_ID ?? '',
    accessToken: process.env.META_CAPI_ACCESS_TOKEN ?? '',
    testEventCode: process.env.META_CAPI_TEST_EVENT_CODE ?? '',
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID ?? '',
    keySecret: process.env.RAZORPAY_KEY_SECRET ?? '',
    /* Settings > Webhooks, not the API Keys page. */
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? '',
  },
} as const;

export const capiReady = () => Boolean(CHECKOUT_CONFIG.meta.pixelId && CHECKOUT_CONFIG.meta.accessToken);

export const isTestMode = () =>
  CHECKOUT_CONFIG.razorpay.keyId.startsWith('rzp_test_') || Boolean(CHECKOUT_CONFIG.meta.testEventCode);
