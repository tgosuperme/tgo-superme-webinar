import type Stripe from 'stripe';

import { NextResponse } from 'next/server';

import { EVENT_DATE, START_TIME, WHATSAPP_INVITE } from '@/app/_landing/offer';
import { CHECKOUT_CONFIG, capiReady, isTestMode } from '@/lib/checkout-config';
import { ga4ServerReady, sendGa4Purchase } from '@/lib/ga4-server';
import { OCCUPATIONS, sendCapiEvent, type Occupation } from '@/lib/meta-capi';
import { readOrderContext } from '@/lib/order-notes';
import { pabblyReady, sendPabblyPurchase } from '@/lib/pabbly';
import { getStripe, stripeConfigured } from '@/lib/stripe';

/**
 * Stripe webhook: the ONLY place a Purchase is reported. The thank-you page is
 * a redirect the buyer can close, so nothing that must happen depends on it.
 * This request comes from Stripe, so its IP and user agent are never read; the
 * buyer's own were carried here in the session metadata.
 *
 * Endpoint:   POST /api/webhooks/stripe
 * Events:     checkout.session.completed
 *             checkout.session.async_payment_succeeded
 *             charge.refunded (logged only)
 *
 * The signature is verified against the RAW body (req.text(), never req.json()):
 * parsing first changes the bytes and every signature fails.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const secret = CHECKOUT_CONFIG.stripe.webhookSecret;
  if (!stripeConfigured() || !secret) {
    console.error('[stripe-webhook] STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET missing, refusing the event');
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const signature = req.headers.get('stripe-signature');
  if (!signature) return NextResponse.json({ ok: false, reason: 'no-signature' }, { status: 400 });

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, signature, secret);
  } catch (err) {
    console.warn('[stripe-webhook] signature verification failed', err);
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const session = event.data.object;
      /* A session can complete before a delayed method has cleared. */
      if (session.payment_status !== 'paid') {
        console.warn(`[stripe-webhook] ${session.id} completed with payment_status=${session.payment_status}, waiting`);
        return NextResponse.json({ ok: true, waiting: session.payment_status });
      }
      return onPaid(session, event.created);
    }
    case 'charge.refunded': {
      const charge = event.data.object;
      const pi = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id ?? '';
      console.warn(
        `[stripe-webhook] refund on ${charge.id} pi=${pi} (${charge.amount_refunded} ${charge.currency}): if this is a webinar seat, remove it`,
      );
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ ok: true, ignored: event.type });
  }
}

async function onPaid(session: Stripe.Checkout.Session, eventCreated: number) {
  const notes = (session.metadata ?? {}) as Record<string, unknown>;

  /* A valid signature proves Stripe called, not that the sale is ours: the
     account also runs SuperMe's other products. 200, not an error, so Stripe
     does not retry a foreign payment. */
  const kind = String(notes.kind ?? '');
  if (kind !== CHECKOUT_CONFIG.orderKind) {
    console.warn(`[stripe-webhook] ignored ${session.id}: kind="${kind || 'none'}", expected "${CHECKOUT_CONFIG.orderKind}"`);
    return NextResponse.json({ ok: true, ignored: 'not-this-funnel' });
  }

  /* The session id is the one id both sides know: the thank-you page receives
     it in ?p= and sends GA4's purchase with it, so the server uses the same
     transaction id and GA4 de-duplicates. Also stable across Stripe retries,
     so it is Meta's event_id. */
  const paymentId = session.id;
  const orderId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? '';
  const value = (session.amount_total ?? 0) / 100 || CHECKOUT_CONFIG.amount;
  const currency = (session.currency ?? '').toUpperCase() || CHECKOUT_CONFIG.currency;
  const createdAt = new Date((eventCreated || Math.floor(Date.now() / 1000)) * 1000).toISOString();

  const ctx = readOrderContext(notes);
  const occupation: Occupation | undefined = OCCUPATIONS.includes(ctx.occupation as Occupation)
    ? (ctx.occupation as Occupation)
    : undefined;

  /* The form's email and phone win over what Stripe collected. */
  const notesEmail = String(notes.email ?? '').trim();
  const gatewayEmail = String(session.customer_details?.email ?? '').trim();
  const email = notesEmail || gatewayEmail;
  const phone = String(notes.ph ?? '') || String(session.customer_details?.phone ?? '').replace(/\D/g, '');
  if (notesEmail && gatewayEmail && notesEmail.toLowerCase() !== gatewayEmail.toLowerCase()) {
    console.warn(`[stripe-webhook] ${paymentId} email differs: form=${notesEmail} stripe=${gatewayEmail}, using form`);
  }

  const eventSourceUrl = CHECKOUT_CONFIG.fallbackEventSourceUrl;

  const ga4 = ga4ServerReady()
    ? await sendGa4Purchase({
        clientId: ctx.gaCid,
        transactionId: paymentId,
        value,
        currency,
        itemId: CHECKOUT_CONFIG.itemId,
        itemName: CHECKOUT_CONFIG.contentName,
      })
    : { ok: false, status: 0 };

  /* Fulfilment BEFORE the CAPI guard: a missing Meta config must never stop a
     paying buyer receiving what they bought. */
  const pabbly = pabblyReady()
    ? await sendPabblyPurchase({
        leadId: String(notes.lead_id ?? ''),
        createdAt,
        firstName: ctx.firstName,
        lastName: ctx.lastName,
        email,
        paymentEmail: gatewayEmail,
        phone,
        city: ctx.city,
        dialCode: ctx.dialCode,
        countryCode: ctx.country,
        fbc: ctx.fbc,
        fbp: ctx.fbp,
        clientIp: ctx.clientIp,
        clientUserAgent: ctx.clientUserAgent,
        externalId: ctx.externalId,
        eventSourceUrl: eventSourceUrl ? `${eventSourceUrl}/checkout` : '',
        amount: value,
        isTest: isTestMode(),
        purchaseEventId: paymentId,
        utmSource: ctx.utmSource,
        utmMedium: ctx.utmMedium,
        utmCampaign: ctx.utmCampaign,
        utmContent: ctx.utmContent,
        utmTerm: ctx.utmTerm,
        fbclid: ctx.fbclid,
        referrer: ctx.referrer,
        landingUrl: ctx.landingUrl,
        paymentId,
        orderId,
        currency,
        product: CHECKOUT_CONFIG.contentName,
        occupation: ctx.occupation,
        eventDate: EVENT_DATE,
        startTime: START_TIME,
        whatsappGroupUrl: WHATSAPP_INVITE,
      })
    : { ok: false, status: 0 };

  if (!capiReady()) {
    console.warn('[stripe-webhook] CAPI not configured, Meta Purchase not sent');
    return NextResponse.json({ ok: true, capi: 'skipped', ga4: ga4.ok, pabbly: pabbly.ok });
  }

  const result = await sendCapiEvent({
    pixelId: CHECKOUT_CONFIG.meta.pixelId,
    accessToken: CHECKOUT_CONFIG.meta.accessToken,
    eventName: 'Purchase',
    eventId: paymentId,
    eventSourceUrl,
    user: {
      email: email || undefined,
      phone: phone || undefined,
      firstName: ctx.firstName || undefined,
      lastName: ctx.lastName || undefined,
      country: ctx.country || undefined,
      city: ctx.city || undefined,
      externalId: ctx.externalId || undefined,
      fbc: ctx.fbc || undefined,
      fbp: ctx.fbp || undefined,
      clientIp: ctx.clientIp || undefined,
      clientUserAgent: ctx.clientUserAgent || undefined,
    },
    value,
    currency,
    orderId: orderId || undefined,
    occupation,
    testEventCode: CHECKOUT_CONFIG.meta.testEventCode || undefined,
  });

  console.log(
    `[stripe-webhook] ${paymentId} Purchase capi=${result.ok} ga4=${ga4.ok} pabbly=${pabbly.ok} meta=${ctx.landingUrl ? 'ok' : 'EMPTY'}`,
  );
  return NextResponse.json({
    ok: true,
    capi: result.ok ? 'sent' : 'error',
    ga4: ga4.ok ? 'sent' : 'skipped',
    pabbly: pabbly.ok ? 'sent' : 'skipped',
  });
}
