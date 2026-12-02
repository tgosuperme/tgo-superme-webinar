import { asset } from './asset-version';
import { BookBlock } from './book';
import { BONUSES, CHALLENGES, CURRICULUM, FAQ, MENTOR } from './content';
import { CheckDot } from './icons';

function Heading({ id, title, em, after, light = false }: { id: string; title: string; em: string; after?: string; light?: boolean }) {
  return (
    <div className={light ? 'section-heading light' : 'section-heading'}>
      <h2 id={id}>
        {title}
        <em>{em}</em>
        {after}
      </h2>
      <span className="rule" aria-hidden />
    </div>
  );
}

export function Curriculum() {
  return (
    <section className="section" aria-labelledby="curriculum-title">
      <div className="container">
        <div className="stage">
          <Heading id="curriculum-title" title={CURRICULUM.title} em={CURRICULUM.titleEm} after={CURRICULUM.titleAfter} light />
          <div className="curriculum-grid">
            {CURRICULUM.cards.map((c) => (
              <article className="curriculum-card" key={c.title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="curriculum-photo" src={asset(c.img)} alt={c.alt} width={c.w} height={c.h} loading="lazy" decoding="async" />
                <h3>{c.title}</h3>
                <ul>
                  {c.items.map((item) => (
                    <li key={item}>
                      <CheckDot size={21} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <BookBlock fine={CURRICULUM.fine} tone="dark" />
        </div>
      </div>
    </section>
  );
}

export function Challenges() {
  return (
    <section className="section soft challenges" aria-labelledby="challenges-title">
      <div className="container">
        <Heading id="challenges-title" title={CHALLENGES.title} em={CHALLENGES.titleEm} />
        <ul className="challenge-grid">
          {CHALLENGES.items.map((item) => (
            <li className="challenge-item" key={item}>
              <CheckDot size={22} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <BookBlock fine={CHALLENGES.fine} />
      </div>
    </section>
  );
}

export function Bonuses() {
  return (
    <section className="section" aria-labelledby="bonuses-title">
      <div className="container">
        <Heading id="bonuses-title" title={BONUSES.title} em={BONUSES.titleEm} />
        <p className="section-intro">{BONUSES.intro}</p>
        <div className="bonus-grid">
          {BONUSES.cards.map((b) => (
            <article className="bonus-card" key={b.kicker}>
              <div className="bonus-visual">
                <span className="bonus-kicker">{b.kicker}</span>
                <div className="bonus-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(b.img)} alt={b.alt} width={b.w} height={b.h} loading="lazy" decoding="async" />
                </div>
              </div>
              <div className="bonus-copy">
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="bonus-disclosure">{BONUSES.disclosure}</p>
        <BookBlock className="panel" title={BONUSES.bookTitle} titleEm={BONUSES.bookTitleEm} fine={BONUSES.fine} />
      </div>
    </section>
  );
}

export function Mentor() {
  return (
    <section className="section" aria-labelledby="mentor-title">
      <div className="container">
        <div className="stage">
          <Heading id="mentor-title" title={MENTOR.title} em={MENTOR.titleEm} light />
          <div className="mentor-grid">
            <figure className="mentor-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(MENTOR.img)} alt={MENTOR.alt} width={1024} height={1024} loading="lazy" decoding="async" />
            </figure>
            <div className="mentor-copy">
              <h3>{MENTOR.name}</h3>
              <p className="mentor-role">{MENTOR.role}</p>
              <p className="mentor-specialty">{MENTOR.specialty}</p>
              <div className="mentor-divider" aria-hidden />
              {MENTOR.bio.map((p) => (
                <p className="mentor-bio" key={p}>
                  {p}
                </p>
              ))}
              <p className="mentor-bio is-key">
                <strong>{MENTOR.bioStrong}</strong>
              </p>
              <BookBlock fine={MENTOR.fine} tone="dark" className="left" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="section faqs" aria-labelledby="faq-title">
      <div className="container">
        <Heading id="faq-title" title={FAQ.title} em={FAQ.titleEm} />
        <div className="faq-list">
          {FAQ.items.map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <div className="stage final">
          <BookBlock title={FAQ.bookTitle} titleEm={FAQ.bookTitleEm} fine={FAQ.fine} tone="dark" />
        </div>
      </div>
    </section>
  );
}
