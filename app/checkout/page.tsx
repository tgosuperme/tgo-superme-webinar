'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Countdown } from '@/app/_landing/book';
import { BONUSES, EARLYBIRD_COPY } from '@/app/_landing/content';
import { Icon } from '@/app/_landing/icons';
import { LEGAL } from '@/app/_landing/legal';
import { CTA_LABEL, EVENT_DATE, EVENT_DAY, PRICE, WORKSHOP_NAME } from '@/app/_landing/offer';
import { Brand } from '@/components/Brand';
import { SiteFooter } from '@/components/SiteFooter';
import { collectSignals } from '@/lib/client-signals';
import { useEarlybird } from '@/lib/earlybird';
import { trackCheckoutArrival, trackInitiateCheckout } from '@/lib/track';

import { CHECKOUT_UI as T, COUNTRIES, OCCUPATION_OPTIONS } from './ui';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const RZP_SDK = 'https://checkout.razorpay.com/v1/checkout.js';

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${RZP_SDK}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const el = document.createElement('script');
    el.src = RZP_SDK;
    el.async = true;
    el.onload = () => resolve(true);
    el.onerror = () => resolve(false);
    document.body.appendChild(el);
  });
}

type Fields = {
  firstName: string;
  lastName: string;
  email: string;
  city: string;
  country: string;
  phone: string;
  occupation: string;
};

/* Subscriber digits only. A single trunk 0 is dropped ("06 12 34 56 78" in
   France), except in Italy where the leading 0 is part of the number. */
function subscriberDigits(phone: string, country: string) {
  const d = phone.replace(/\D/g, '');
  return country !== 'it' && d.startsWith('0') ? d.slice(1) : d;
}

export default function CheckoutPage() {
  const [f, setF] = useState<Fields>({
    firstName: '',
    lastName: '',
    email: '',
    city: '',
    country: 'fr',
    phone: '',
    occupation: '',
  });
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const { ended } = useEarlybird();

  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    trackCheckoutArrival();
  }, []);

  const dockRef = useRef<HTMLDivElement>(null);
  const [dockHeight, setDockHeight] = useState(0);
  useEffect(() => {
    const el = dockRef.current;
    if (!el) return;
    const measure = () => setDockHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const digits = subscriberDigits(f.phone, f.country);
  const v = useMemo(
    () => ({
      firstName: f.firstName.trim().length > 1,
      lastName: f.lastName.trim().length > 0,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()),
      city: f.city.trim().length > 1,
      phone: digits.length >= 7 && digits.length <= 12,
      occupation: f.occupation !== '',
    }),
    [f, digits],
  );
  const valid = Object.values(v).every(Boolean);
  const dial = COUNTRIES.find((c) => c.iso === f.country)?.dial ?? '+33';
  const e164 = `${dial}${digits}`.replace(/\D/g, '');

  const set = (k: keyof Fields) => (x: string) => setF((s) => ({ ...s, [k]: x }));

  const startPayment = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    setFailed('');
    if (ended) return;
    if (!valid) {
      document.getElementById('checkout-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (busy) return;
    setBusy(true);

    const person = {
      email: f.email.trim(),
      phone: e164,
      firstName: f.firstName.trim(),
      lastName: f.lastName.trim(),
      city: f.city.trim(),
      country: f.country,
      occupation: f.occupation,
    };
    trackInitiateCheckout(person);

    try {
      const sdk = await loadRazorpay();
      if (!sdk) throw new Error('sdk');

      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...person, dialCode: dial, ...collectSignals() }),
      });
      const order = await res.json();
      if (!res.ok || !order?.ok) {
        setBusy(false);
        setFailed(order?.reason === 'not-configured' ? T.errors.notConfigured : T.errors.generic);
        return;
      }

      const rzp = new window.Razorpay!({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: LEGAL.brand,
        description: WORKSHOP_NAME,
        prefill: { name: `${person.firstName} ${person.lastName}`, email: person.email, contact: `+${e164}` },
        /* Stops Razorpay overwriting our prefill with a remembered customer
           on a shared device. */
        readonly: { email: true, contact: true },
        theme: { color: '#053279' },
        modal: { ondismiss: () => setBusy(false) },
        /* Navigation only. Purchase belongs to the webhook. */
        handler: (r: { razorpay_payment_id: string }) => {
          window.location.href = `/thank-you?p=${encodeURIComponent(r.razorpay_payment_id)}`;
        },
      });
      rzp.open();
    } catch {
      setBusy(false);
      setFailed(T.errors.generic);
    }
  };

  const bad = (k: keyof typeof v) => touched && !v[k];
  const payLabel = ended ? EARLYBIRD_COPY.endedOffer : busy ? T.busy : CTA_LABEL;

  return (
    <div className="co" style={dockHeight ? { paddingBottom: dockHeight } : undefined}>
      <header className="container co-head">
        <Link className="co-back" href="/">
          <Icon name="arrowLeft" size={18} />
          {T.back}
        </Link>
        <Brand />
        <span className="co-head-spacer" aria-hidden />
      </header>

      <main className="container co-main">
        <div className="co-masthead">
          <span className="eyebrow">
            <span className="dot" aria-hidden />
            {WORKSHOP_NAME}
          </span>
          <h1>{T.headline}</h1>
          <p>
            {EVENT_DATE} · {EVENT_DAY} · En direct sur Zoom · En français
          </p>
        </div>

        <div className="co-grid">
          <aside className="co-card co-summary">
            <p className="co-eyebrow">{T.summaryEyebrow}</p>
            <h2 className="co-h2 desk">{T.summaryHeading}</h2>

            <div className="co-lead">
              <span className="co-lead-ic">
                <Icon name="video" size={24} />
              </span>
              <div className="co-lead-t">
                <b>{WORKSHOP_NAME}</b>
                <small>
                  {EVENT_DATE} · {EVENT_DAY} · En direct sur Zoom
                </small>
              </div>
              <span className="co-lead-price">{PRICE}</span>
            </div>

            <div className="desk">
              <p className="co-sub">{T.bonusesLabel}</p>
              <ul className="co-bonus">
                {BONUSES.cards.map((b) => (
                  <li key={b.kicker}>
                    <Icon name="gift" size={18} />
                    <span>{b.title}</span>
                    <em>{T.bonusValue}</em>
                  </li>
                ))}
              </ul>
              <div className="co-total">
                <div>
                  <span>{T.total}</span>
                  <small>{T.totalNote}</small>
                </div>
                <b>{PRICE}</b>
              </div>
              <div className="co-method">
                <Icon name="card" size={22} />
                <div>
                  <b>{T.methodTitle}</b>
                  <small>{T.methodBody}</small>
                </div>
              </div>
            </div>
          </aside>

          <form id="checkout-form" className="co-card co-form" onSubmit={startPayment} noValidate>
            <p className="co-eyebrow">{T.formEyebrow}</p>
            <h2 className="co-h2 desk">{T.formHeading}</h2>
            <p className="co-hint desk">{T.formHint}</p>

            <div className="co-fields">
              <div className="co-row">
                <Field label={T.fields.firstName} autoComplete="given-name" value={f.firstName} onChange={set('firstName')} error={bad('firstName') ? T.errors.firstName : ''} />
                <Field label={T.fields.lastName} autoComplete="family-name" value={f.lastName} onChange={set('lastName')} error={bad('lastName') ? T.errors.lastName : ''} />
              </div>
              <Field label={T.fields.email} type="email" autoComplete="email" inputMode="email" value={f.email} onChange={set('email')} error={bad('email') ? T.errors.email : ''} />
              <Field label={T.fields.city} autoComplete="address-level2" value={f.city} onChange={set('city')} error={bad('city') ? T.errors.city : ''} />

              <label className="co-field">
                <span className="co-label">{T.fields.country}</span>
                <select className="co-input" value={f.country} onChange={(e) => set('country')(e.target.value)} autoComplete="country">
                  {COUNTRIES.map((c) => (
                    <option key={c.iso} value={c.iso}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="co-field">
                <span className="co-label">{T.fields.phone}</span>
                <span className={bad('phone') ? 'co-phone is-bad' : 'co-phone'}>
                  <span className="co-dial">{dial}</span>
                  <input
                    className="co-input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={f.phone}
                    onChange={(e) => set('phone')(e.target.value)}
                  />
                </span>
                {bad('phone') && <span className="co-err">{T.errors.phone}</span>}
              </label>

              <label className="co-field">
                <span className="co-label">{T.fields.occupation}</span>
                <select
                  className={bad('occupation') ? 'co-input is-bad' : 'co-input'}
                  value={f.occupation}
                  onChange={(e) => set('occupation')(e.target.value)}
                >
                  <option value="" disabled>
                    {T.fields.occupationPlaceholder}
                  </option>
                  {OCCUPATION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                {bad('occupation') && <span className="co-err">{T.errors.occupation}</span>}
              </label>
            </div>

            <button type="submit" className="btn cta co-pay" disabled={busy || ended}>
              {payLabel}
              {!busy && !ended && (
                <span className="arrow" aria-hidden>
                  →
                </span>
              )}
            </button>
            <Countdown />
            {failed && (
              <p className="co-failed" role="alert">
                {failed}
              </p>
            )}

            <ul className="co-pointers">
              <li>
                <Icon name="shield" size={16} />
                {T.pointers[0]}
              </li>
              <li>
                <Icon name="lock" size={16} />
                {T.pointers[1]}
              </li>
              <li>
                <Icon name="card" size={16} />
                {T.pointers[2]}
              </li>
            </ul>
            <p className="co-consent">
              {T.consentBefore}
              <a href={LEGAL.termsUrl} target="_blank" rel="noopener noreferrer">
                {T.consentTerms}
              </a>
              {T.consentMiddle}
              <a href={LEGAL.privacyUrl} target="_blank" rel="noopener noreferrer">
                {T.consentPrivacy}
              </a>
              {T.consentAfter}
            </p>
          </form>
        </div>
      </main>

      <SiteFooter />

      <div className="co-dock" ref={dockRef}>
        <div className="co-dock-total">
          <small>{T.totalToday}</small>
          <b>{PRICE}</b>
        </div>
        <button type="button" className="btn cta" disabled={busy || ended} onClick={() => startPayment()}>
          {payLabel}
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  type = 'text',
  autoComplete,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error: string;
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
}) {
  return (
    <label className="co-field">
      <span className="co-label">{label}</span>
      <input
        className={error ? 'co-input is-bad' : 'co-input'}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <span className="co-err">{error}</span>}
    </label>
  );
}
