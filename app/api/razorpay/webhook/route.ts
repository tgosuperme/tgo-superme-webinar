import crypto from 'crypto';

import { NextResponse } from 'next/server';

import { EVENT_DATE, START_TIME, WHATSAPP_INVITE } from '@/app/_landing/offer';
import { CHECKOUT_CONFIG, capiReady, isTestMode } from '@/lib/checkout-config';
import { ga4ServerReady, sendGa4Purchase } from '@/lib/ga4-server';
import { OCCUPATIONS, sendCapiEvent, type Occupation } from '@/lib/meta-capi';
import { readOrderContext } from '@/lib/order-notes';
import { pabblyReady, sendPabblyPurchase } from '@/lib/pabbly';

/**
 * Razorpay webhook: the ONLY place a Purchase is reported. This request comes
 * from Razorpay, so its IP and user agent are never read; the buyer's own
 * were carried here in the order notes.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get('x-razorpay-signature') ?? '';
  const secret = CHECKOUT_CONFIG.razorpay.webhookSecret;

  if (!secret) {
    console.error('[rzp-webhook] no webhook secret configured');
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  const valid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
  if (!valid) {
    console.warn('[rzp-webhook] bad signature, rejected');
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let parsed: { event?: string; payload?: { payment?: { entity?: Record<string, unknown> } } };
  try {
    parsed = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, reason: 'bad-json' }, { status: 400 });
  }
  if (parsed.event !== 'payment.captured') {
    return NextResponse.json({ ok: true, ignored: parsed.event });
  }

  const payment = parsed.payload?.payment?.entity ?? {};
  const notes = (payment.notes ?? {}) as Record<string, unknown>;

  /* A valid signature proves Razorpay called, not that the sale is ours: the
     account fans every payment out to every registered URL. 200, not an
     error, so Razorpay does not retry a foreign payment for hours. */
  const kind = String(notes.kind ?? '');
  if (kind !== CHECKOUT_CONFIG.orderKind) {
    console.warn(
      `[rzp-webhook] ignored payment ${String(payment.id ?? '')}: kind="${kind || 'none'}", expected "${CHECKOUT_CONFIG.orderKind}"`,
    );
    return NextResponse.json({ ok: true, ignored: 'not-this-funnel' });
  }

  const paymentId = String(payment.id ?? '');
  const orderId = String(payment.order_id ?? '');
  const value = Number(payment.amount ?? 0) / 100 || CHECKOUT_CONFIG.amount;
  const currency = String(payment.currency ?? '') || CHECKOUT_CONFIG.currency;

  const capturedAt = Number(payment.created_at ?? 0);
  const createdAt =
    Number.isFinite(capturedAt) && capturedAt > 0 ? new Date(capturedAt * 1000).toISOString() : new Date().toISOString();

  const ctx = readOrderContext(notes);
  const occupation: Occupation | undefined = OCCUPATIONS.includes(ctx.occupation as Occupation)
    ? (ctx.occupation as Occupation)
    : undefined;

  /* The form's email wins: Razorpay pre-fills a remembered customer on a
     shared device, which once sent a buyer's invite to a stranger. Phone
     comes from the payment, the number actually transacted with. */
  const notesEmail = String(notes.email ?? '').trim();
  const gatewayEmail = String(payment.email ?? '').trim();
  const email = notesEmail || gatewayEmail;
  const phone = String(payment.contact ?? '');
  if (notesEmail && gatewayEmail && notesEmail.toLowerCase() !== gatewayEmail.toLowerCase()) {
    console.warn(`[rzp-webhook] ${paymentId} email differs: form=${notesEmail} gateway=${gatewayEmail}, using form`);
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
    console.warn('[rzp-webhook] CAPI not configured, Meta Purchase not sent');
    return NextResponse.json({ ok: true, capi: 'skipped', ga4: ga4.ok, pabbly: pabbly.ok });
  }

  /* event_id = payment id, stable across Razorpay retries. */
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
    `[rzp-webhook] ${paymentId} Purchase capi=${result.ok} ga4=${ga4.ok} pabbly=${pabbly.ok} notes=${ctx.landingUrl ? 'ok' : 'EMPTY'}`,
  );
  return NextResponse.json({
    ok: true,
    capi: result.ok ? 'sent' : 'error',
    ga4: ga4.ok ? 'sent' : 'skipped',
    pabbly: pabbly.ok ? 'sent' : 'skipped',
  });
}
