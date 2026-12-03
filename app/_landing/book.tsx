'use client';

import Link from 'next/link';

import { useEarlybird } from '@/lib/earlybird';

import { EARLYBIRD_COPY } from './content';
import { Icon } from './icons';
import { CHECKOUT_HREF, CTA_LABEL } from './offer';

/* At zero the launch price is extended, never withdrawn: the line changes and
   the clock hides, but nothing on the page or the checkout locks. */
export function Countdown() {
  const { ended, clock } = useEarlybird();
  return (
    <div className={ended ? 'eb is-ended' : 'eb'}>
      <Icon name="clock" size={17} />
      <span className="eb-label" aria-live="polite">
        {ended ? EARLYBIRD_COPY.ended : EARLYBIRD_COPY.running}
      </span>
      {!ended && (
        <span className="eb-time" role="timer" aria-live="off">
          {clock}
        </span>
      )}
    </div>
  );
}

export function PriceBadge({ text }: { text: string }) {
  return <span className="price-badge">{text}</span>;
}

export function BookCta({ className = '' }: { className?: string }) {
  return (
    <Link className={`btn cta ${className}`} href={CHECKOUT_HREF}>
      {CTA_LABEL} <span className="arrow" aria-hidden>→</span>
    </Link>
  );
}

/* CTA + countdown + fine print: the block that closes every section. */
export function BookBlock({
  fine,
  title,
  titleEm,
  tone = 'light',
  className = '',
}: {
  fine: string;
  title?: string;
  titleEm?: string;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div className={`book ${tone === 'dark' ? 'on-dark' : ''} ${className}`}>
      {title && (
        <h3 className="book-title">
          {title}
          <span>{titleEm}</span>
        </h3>
      )}
      <BookCta className={tone === 'dark' ? 'white' : ''} />
      <Countdown />
      <p className="book-fine">{fine}</p>
    </div>
  );
}
