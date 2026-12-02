import crypto from 'crypto';

import { NextResponse } from 'next/server';

import { WORKSHOP_NAME } from '@/app/_landing/offer';
import { ATTR_COOKIE, packJsonNote, readAttrCookie } from '@/lib/attribution-edge';
import { CHECKOUT_CONFIG, isTestMode } from '@/lib/checkout-config';
import { readClientIp, readClientUserAgent, readRequestCookie } from '@/lib/request-signals';
import { getStripe, siteOrigin, stripeConfigured } from '@/lib/stripe';

/**
 * Creates the Stripe Checkout Session the buyer is redirected to. The session
 * metadata is the only carrier to the webhook, and this is the last request the
 * buyer's own browser makes, so IP, user agent and cookies are read HERE.
 * Same keys the order notes used, so lib/order-notes reads them unchanged.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const truncate = (v: unknown, max = 256) => {
  const s = v == null ? '' : String(v);
  return s.length > max ? s.slice(0, max) : s;
};

export async function POST(req: Request) {
  if (!stripeConfigured()) {
    console.error(
      process.env.STRIPE_SECRET_KEY?.trim()
        ? '[checkout] STRIPE_SECRET_KEY is set but malformed: it must start with sk_test_, sk_live_ or rk_'
        : '[checkout] STRIPE_SECRET_KEY is not set',
    );
    return NextResponse.json({ ok: false, reason: 'not-configured' }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: 'bad-json' }, { status: 400 });
  }

  const firstName = truncate(body.firstName, 80).trim();
  const lastName = truncate(body.lastName, 80).trim();
  const email = truncate(body.email, 160).trim();
  const phone = truncate(body.phone, 20).replace(/\D/g, '');
  const city = truncate(body.city, 80).trim();
  const country = truncate(body.country, 2).trim().toLowerCase();
  const occupation = truncate(body.occupation, 32).trim();

  if (!firstName || !lastName || !email || !phone || !city || !country || !occupation) {
    return NextResponse.json({ ok: false, reason: 'missing-fields' }, { status: 400 });
  }

  const utm = (body.utm ?? {}) as Record<string, string | undefined>;
  const leadId = crypto.randomUUID();

  /* Body first (it may hold an fbc synthesised from fbclid), the cookie on
     this same-origin request as the catch when the pixel was blocked. */
  const fbc = truncate(body.fbc) || truncate(readRequestCookie(req, '_fbc'));
  const fbp = truncate(body.fbp) || truncate(readRequestCookie(req, '_fbp'));
  const edge = readAttrCookie(readRequestCookie(req, ATTR_COOKIE));

  const landingUrl = truncate(body.landingUrl, 256) || truncate(edge.landingUrl, 256);
  const referrer = truncate(body.referrer, 200) || truncate(edge.referrer, 200);
  const fbclid = truncate(body.fbclid, 200) || truncate(edge.fbclid, 200);
  const utmOf = (bodyVal: string | undefined, edgeVal: string | undefined) => truncate(bodyVal, 100) || truncate(edgeVal, 100);

  /* Stripe allows 50 keys of up to 500 characters; these stay far inside it. */
  const metadata: Record<string, string> = {
    kind: CHECKOUT_CONFIG.orderKind,
    lead_id: leadId,
    name: truncate(`${firstName} ${lastName}`.trim()),
    email: truncate(email),
    ph: phone,
    cust: packJsonNote({
      fn: truncate(firstName, 40),
      ln: truncate(lastName, 40),
      ct: truncate(city, 40),
      co: country,
      dl: truncate(body.dialCode, 6),
    }),
    meta: packJsonNote({
      oc: truncate(occupation, 32),
      xid: truncate(body.externalId, 40),
      ga: truncate(body.gaClientId, 40),
    }),
    utm: packJsonNote({
      s: truncate(utmOf(utm.source, edge.utmSource), 20),
      m: truncate(utmOf(utm.medium, edge.utmMedium), 55),
      c: truncate(utmOf(utm.campaign, edge.utmCampaign), 55),
      n: truncate(utmOf(utm.content, edge.utmContent), 55),
      t: truncate(utmOf(utm.term, edge.utmTerm), 25),
    }),
    fbc,
    fbp,
    ip: readClientIp(req),
    ua: truncate(readClientUserAgent(req), 256),
    clid: fbclid,
    ref: referrer,
    lp: landingUrl,
  };

  const origin = siteOrigin(req);

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      locale: 'fr',
      customer_email: email,
      client_reference_id: leadId,
      /* Priced on the server from offer.ts, never from the request body.
         Payment methods come from the Stripe dashboard settings. */
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CHECKOUT_CONFIG.currency.toLowerCase(),
            unit_amount: CHECKOUT_CONFIG.amountMinor,
            product_data: { name: WORKSHOP_NAME },
          },
        },
      ],
      metadata,
      /* kind + lead id on the PaymentIntent too, so a payment found in the
         dashboard can be traced back to this funnel. */
      payment_intent_data: { metadata: { kind: CHECKOUT_CONFIG.orderKind, lead_id: leadId }, description: WORKSHOP_NAME },
      success_url: `${origin}/thank-you?p={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout`,
    });

    if (!session.url) {
      console.error(`[checkout] session ${session.id} came back without a url`);
      return NextResponse.json({ ok: false, reason: 'gateway' }, { status: 502 });
    }

    return NextResponse.json({ ok: true, leadId, isTest: isTestMode(), url: session.url });
  } catch (e) {
    console.error('[checkout] stripe session failed', e);
    return NextResponse.json({ ok: false, reason: 'gateway' }, { status: 502 });
  }
}
