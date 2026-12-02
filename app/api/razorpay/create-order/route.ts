import crypto from 'crypto';

import { NextResponse } from 'next/server';

import { ATTR_COOKIE, packJsonNote, readAttrCookie } from '@/lib/attribution-edge';
import { CHECKOUT_CONFIG, isTestMode } from '@/lib/checkout-config';
import { readClientIp, readClientUserAgent, readRequestCookie } from '@/lib/request-signals';

/**
 * Creates the Razorpay order the browser then pays. The notes are the only
 * carrier to the webhook, and this is the last request the buyer's own
 * browser makes, so IP, user agent and cookies are read HERE.
 *
 * Razorpay allows 15 note keys at 256 chars each and REJECTS the order past
 * either limit. One key per field; the three bundles go through packJsonNote.
 */

const truncate = (v: unknown, max = 256) => {
  const s = v == null ? '' : String(v);
  return s.length > max ? s.slice(0, max) : s;
};

export async function POST(req: Request) {
  const { keyId, keySecret } = CHECKOUT_CONFIG.razorpay;
  if (!keyId || !keySecret) {
    console.error('[create-order] Razorpay keys not configured');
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

  /* Fourteen keys. UTM caps follow TGO's convention (source = placement,
     medium/campaign/content = Meta names, term = ad id): 20/55/55/55/25. */
  const notes: Record<string, string> = {
    kind: CHECKOUT_CONFIG.orderKind,
    lead_id: leadId,
    name: truncate(`${firstName} ${lastName}`.trim()),
    email: truncate(email),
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

  for (const [k, v] of Object.entries(notes)) {
    if (v.length > 256) {
      console.error(`[create-order] note "${k}" over 256 chars (${v.length}), trimming`);
      notes[k] = v.slice(0, 256);
    }
  }
  if (Object.keys(notes).length > 15) {
    console.error('[create-order] notes over Razorpay 15-key cap', Object.keys(notes).length);
  }

  try {
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      },
      body: JSON.stringify({
        /* Priced on the server from offer.ts, never from the request body. */
        amount: CHECKOUT_CONFIG.amountMinor,
        currency: CHECKOUT_CONFIG.currency,
        receipt: `${CHECKOUT_CONFIG.receiptPrefix}${Date.now()}`,
        notes,
      }),
    });

    const order = await res.json();
    if (!res.ok || !order?.id) {
      const err = order?.error ?? {};
      console.error(
        `[create-order] razorpay rejected http=${res.status} code=${err.code ?? '?'} ` +
          `step=${err.step ?? '?'} field=${err.field ?? '-'} desc=${err.description ?? JSON.stringify(order)}`,
      );
      return NextResponse.json({ ok: false, reason: 'gateway' }, { status: 502 });
    }

    return NextResponse.json({
      ok: true,
      leadId,
      isTest: isTestMode(),
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (e) {
    console.error('[create-order] failed', e);
    return NextResponse.json({ ok: false, reason: 'network' }, { status: 502 });
  }
}
