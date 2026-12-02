import Stripe from 'stripe';

let client: Stripe | null = null;

/* Prefix check, not just presence: a key pasted without its sk_ prefix is a
   non-empty string that Stripe rejects, and the buyer would see a "try again"
   error that can never succeed. */
export function stripeConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return Boolean(key && /^(sk_test_|sk_live_|rk_test_|rk_live_)/.test(key));
}

/* Lazy, so a build or render without the key never throws. */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
  if (!client) client = new Stripe(key, { appInfo: { name: 'SuperMe webinar écrans', version: '1.0.0' } });
  return client;
}

/* Absolute origin for Stripe's success and cancel URLs. The configured site
   wins; otherwise the request host keeps a preview or localhost purchase
   returning to the deployment it started from. */
export function siteOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');
  if (configured) return configured;
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!host) return new URL(req.url).origin;
  const proto = req.headers.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}
