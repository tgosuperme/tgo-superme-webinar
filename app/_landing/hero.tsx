import { Brand } from '@/components/Brand';

import { asset } from './asset-version';
import { BookCta, Countdown, PriceBadge } from './book';
import { HERO } from './content';
import { Icon } from './icons';

export function Hero() {
  return (
    <section className="hero-wrap" aria-labelledby="main-title">
      <header className="container header">
        <Brand />
      </header>

      <div className="container hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="dot" aria-hidden />
            {HERO.eyebrow}
          </span>
          <p className="hero-audience">{HERO.audience}</p>
          <h1 id="main-title">
            {HERO.headline}
            <em>{HERO.headlineEm}</em>
          </h1>
          <p className="hero-mechanism">{HERO.mechanism}</p>
          <p className="hero-reassure">{HERO.reassure}</p>
        </div>

        <div className="hero-middle">
          <aside className="speaker">
            <div className="speaker-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset('/img/nathalie-lamarque.webp')} alt={HERO.speaker.alt} width={1024} height={1024} />
            </div>
            <div className="speaker-card">
              <small>{HERO.speaker.kicker}</small>
              <h2>{HERO.speaker.name}</h2>
              <p>{HERO.speaker.role}</p>
            </div>
          </aside>

          <div className="booking">
            <div className="event-grid">
              {HERO.tiles.map((t) => (
                <div className="event-tile" key={t.strong}>
                  <span className="event-icon">
                    <Icon name={t.icon} size={23} />
                  </span>
                  <div>
                    <strong>{t.strong}</strong>
                    <small>{t.small}</small>
                  </div>
                </div>
              ))}
            </div>
            <div className="price-row">
              <PriceBadge text={HERO.priceBadge} />
            </div>
            <BookCta className="lg" />
            <Countdown />
            <p className="book-fine">{HERO.fine}</p>
          </div>
        </div>

        <div className="hero-inclusions">
          {HERO.inclusions.map((i) => (
            <span key={i.text}>
              <Icon name={i.icon} size={21} />
              {i.text}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
