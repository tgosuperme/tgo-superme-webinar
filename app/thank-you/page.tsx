'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';

import { BONUSES, HERO } from '@/app/_landing/content';
import { Icon } from '@/app/_landing/icons';
import { EVENT_DATE, EVENT_DAY, START_TIME, WHATSAPP_INVITE, WORKSHOP_NAME } from '@/app/_landing/offer';
import { THANKYOU_UI as T } from '@/app/checkout/ui';
import { Brand } from '@/components/Brand';
import { SiteFooter } from '@/components/SiteFooter';
import { Todo } from '@/components/Todo';
import { trackPurchase } from '@/lib/track';

/* Challenge thank-you: seat confirmed, then the one next step (the WhatsApp
   group). Meta's Purchase already came from the webhook; this page sends the
   GA4 browser copy only. */
export default function Page() {
  return (
    <Suspense fallback={null}>
      <ThankYou />
    </Suspense>
  );
}

function WhatsAppGlyph({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

function JoinButton({ className = '' }: { className?: string }) {
  if (!WHATSAPP_INVITE) {
    return (
      <p className="ty-missing">
        <Todo>{T.stepMissing}</Todo>
      </p>
    );
  }
  return (
    <a className={`ty-wa ${className}`} href={WHATSAPP_INVITE} target="_blank" rel="noopener noreferrer">
      <WhatsAppGlyph />
      {T.stepCta}
    </a>
  );
}

function ThankYou() {
  const paymentId = useSearchParams().get('p') ?? '';

  useEffect(() => {
    if (paymentId) trackPurchase(paymentId);
  }, [paymentId]);

  const details = [
    { icon: 'calendar' as const, strong: EVENT_DATE, small: EVENT_DAY },
    { icon: 'clock' as const, strong: START_TIME || null, small: '2 heures · Atelier en direct' },
    { icon: 'video' as const, strong: 'En direct sur Zoom', small: 'En français' },
  ];

  return (
    <div className={WHATSAPP_INVITE ? 'ty has-dock' : 'ty'}>
      <header className="container header">
        <Brand />
      </header>

      <main>
        <section className="container ty-hero">
          <span className="ty-seal" aria-hidden>
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>
          <span className="eyebrow">
            <span className="dot" aria-hidden />
            {T.sealLabel}
          </span>
          <h1>{T.headline}</h1>
          <p className="ty-sub">{T.sub}</p>
          {paymentId && (
            <p className="ty-receipt">
              {T.receipt} : <b>{paymentId.slice(-10).toUpperCase()}</b>
            </p>
          )}
        </section>

        <section className="container ty-step">
          <div className="ty-step-card">
            <span className="ty-step-ic">
              <WhatsAppGlyph size={30} />
            </span>
            <div className="ty-step-copy">
              <p className="ty-eyebrow">{T.stepEyebrow}</p>
              <h2>{T.stepTitle}</h2>
              <p>{T.stepBody}</p>
              <JoinButton />
              {WHATSAPP_INVITE && <small className="ty-hint">{T.stepHint}</small>}
            </div>
          </div>
        </section>

        <section className="container ty-block">
          <p className="ty-eyebrow center">{T.detailsEyebrow}</p>
          <h2 className="ty-h2">{WORKSHOP_NAME}</h2>
          <div className="ty-details">
            {details.map((d) => (
              <div className="ty-detail" key={d.small}>
                <span className="ty-detail-ic">
                  <Icon name={d.icon} size={22} />
                </span>
                <div>
                  <strong>{d.strong ?? <Todo>heure de début</Todo>}</strong>
                  <small>{d.small}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container ty-block">
          <p className="ty-eyebrow center">{T.insideEyebrow}</p>
          <ul className="ty-inside">
            {HERO.inclusions.slice(0, 1).map((i) => (
              <li key={i.text}>
                <Icon name="video" size={20} />
                <span>{i.text}</span>
              </li>
            ))}
            {BONUSES.cards.map((b) => (
              <li key={b.kicker}>
                <Icon name="gift" size={20} />
                <span>
                  <small>{b.kicker}</small>
                  {b.title}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="container ty-block">
          <div className="ty-early">
            <Icon name="clock" size={26} />
            <div>
              <h2>{T.earlyTitle}</h2>
              <p>{T.earlyBody}</p>
            </div>
          </div>
        </section>

        <section className="container ty-block">
          <p className="ty-eyebrow center">{T.prepEyebrow}</p>
          <ol className="ty-prep">
            {T.prep.map((p, i) => (
              <li key={p}>
                <span className="ty-prep-no">{i + 1}</span>
                {p}
              </li>
            ))}
          </ol>
        </section>

        <section className="container ty-block ty-final">
          <div className="ty-final-card">
            <h2>{T.finalTitle}</h2>
            <p>{T.finalBody}</p>
            <JoinButton />
          </div>
        </section>
      </main>

      <SiteFooter />

      {WHATSAPP_INVITE && (
        <div className="ty-dock">
          <JoinButton />
        </div>
      )}
    </div>
  );
}
