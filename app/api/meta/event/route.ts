import { NextResponse } from 'next/server';

import { CHECKOUT_CONFIG, capiReady } from '@/lib/checkout-config';
import { OCCUPATIONS, sendCapiEvent, sha256Hex, type Occupation, type SendableEvent } from '@/lib/meta-capi';
import { readClientIp, readClientUserAgent } from '@/lib/request-signals';

/* The pre-payment events only. Purchase is deliberately absent: it comes from
   the Razorpay webhook, so this public route can never forge a sale. */
const ALLOWED: SendableEvent[] = ['ViewContent', 'AddToCart', 'InitiateCheckout', 'QualifiedLead'];

const str = (v: unknown) => (typeof v === 'string' ? v : '');

export async function POST(req: Request) {
  if (!capiReady()) return NextResponse.json({ ok: false, reason: 'capi-not-configured' });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: 'bad-json' }, { status: 400 });
  }

  const eventName = str(body.eventName) as SendableEvent;
  if (!ALLOWED.includes(eventName)) {
    return NextResponse.json({ ok: false, reason: 'event-not-allowed' }, { status: 400 });
  }

  const rawOccupation = str(body.occupation) as Occupation;
  const occupation = OCCUPATIONS.includes(rawOccupation) ? rawOccupation : undefined;
  if (eventName === 'QualifiedLead' && occupation !== 'working_professional') {
    return NextResponse.json({ ok: false, reason: 'not-qualified' }, { status: 400 });
  }

  const email = str(body.email);
  const fbp = str(body.fbp) || undefined;
  const country = str(body.country);
  const seed = email || fbp || `${Date.now()}_${Math.random()}`;
  const eventId = sha256Hex(`${seed}|${eventName}`);

  const result = await sendCapiEvent({
    pixelId: CHECKOUT_CONFIG.meta.pixelId,
    accessToken: CHECKOUT_CONFIG.meta.accessToken,
    eventName,
    eventId,
    eventSourceUrl: str(body.eventSourceUrl) || CHECKOUT_CONFIG.fallbackEventSourceUrl,
    user: {
      email: email || undefined,
      phone: str(body.phone) || undefined,
      firstName: str(body.firstName) || undefined,
      lastName: str(body.lastName) || undefined,
      /* Omitted rather than guessed on landing events: a wrong hashed country
         matches worse than none. */
      country: country.length === 2 ? country.toLowerCase() : undefined,
      city: str(body.city) || undefined,
      externalId: str(body.externalId) || undefined,
      fbc: str(body.fbc) || undefined,
      fbp,
      clientIp: readClientIp(req) || undefined,
      clientUserAgent: readClientUserAgent(req) || undefined,
    },
    value: CHECKOUT_CONFIG.amount,
    currency: CHECKOUT_CONFIG.currency,
    occupation,
    testEventCode: CHECKOUT_CONFIG.meta.testEventCode || undefined,
  });

  return NextResponse.json({ ok: result.ok, eventName, eventId });
}
