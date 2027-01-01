import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { services, brand } from '../data/site';
import { Icon, type IconName } from '../components/Icon';
import { Button } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CtaBand } from '../components/CtaBand';

export default function ServicesPage() {
  const { hash } = useLocation();

  // Move focus to the deep-linked service for keyboard/AT users.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.focus({ preventScroll: true });
  }, [hash]);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'Services' }]} />
          <span className="eyebrow">Services</span>
          <h1>Six ways we can help — separately or together</h1>
          <p className="lead">
            Every service is scoped and priced in writing before work begins. None of them
            guarantees an admission or a visa, because neither is ours to guarantee.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid--2" style={{ gap: '2rem' }}>
            {services.map((s, i) => (
              <Reveal key={s.id} delay={(i % 2) * 60}>
                <article
                  id={s.id}
                  className="card service-card"
                  tabIndex={-1}
                  aria-labelledby={`${s.id}-title`}
                >
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <span className="card__icon" aria-hidden="true">
                      <Icon name={s.icon as IconName} size={26} />
                    </span>
                    <div>
                      <h2 id={`${s.id}-title`} className="card__title" style={{ fontSize: '1.25rem' }}>
                        {s.title}
                      </h2>
                      <p className="testimonial__tag">Service {String(i + 1).padStart(2, '0')}</p>
                    </div>
                  </div>
                  <p className="card__text" style={{ fontSize: 'var(--fs-base)' }}>
                    {s.summary}
                  </p>
                  <ul className="card__list">
                    {s.details.map((d) => (
                      <li key={d}>
                        <Icon name="check" size={15} /> {d}
                      </li>
                    ))}
                  </ul>
                  <div className="card__footer" style={{ borderTop: '1px solid var(--line)', paddingTop: '1rem' }}>
                    <Button to="/contact?interest=service" variant="ghost" size="sm" icon="arrowRight">
                      Ask about this service
                    </Button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container">
          <div className="two-col">
            <Reveal>
              <span className="eyebrow">What we will not do</span>
              <h2 style={{ marginTop: '0.85rem' }}>Clear boundaries build trust</h2>
              <ul className="value-list" style={{ marginTop: '1.5rem' }}>
                <li>
                  <Icon name="alert" size={20} />
                  <span>
                    <strong>No guaranteed admission or visa</strong>
                    <span>Any claim otherwise is a red flag, including our own.</span>
                  </span>
                </li>
                <li>
                  <Icon name="alert" size={20} />
                  <span>
                    <strong>No ghostwriting</strong>
                    <span>We edit and challenge your writing; your application stays yours.</span>
                  </span>
                </li>
                <li>
                  <Icon name="alert" size={20} />
                  <span>
                    <strong>No undisclosed commissions</strong>
                    <span>Any institution-paid referral fee is disclosed in writing.</span>
                  </span>
                </li>
                <li>
                  <Icon name="alert" size={20} />
                  <span>
                    <strong>No invented statistics</strong>
                    <span>Outcome figures would be real, dated and sourced before we show them.</span>
                  </span>
                </li>
              </ul>
            </Reveal>
            <Reveal delay={120}>
              <div className="form-card">
                <h2 style={{ fontSize: '1.3rem' }}>Not sure which service fits?</h2>
                <p className="muted" style={{ marginTop: '0.75rem', lineHeight: 1.65 }}>
                  Tell us what stage you are at and we will recommend the smallest useful piece of
                  help — sometimes that is a single conversation, and we will say so.
                </p>
                <div className="stack" style={{ marginTop: '1.5rem' }}>
                  <Button to="/contact" icon="calendarCheck" fullWidth>
                    Book a free consultation
                  </Button>
                  <Button href={`mailto:${brand.email}`} variant="secondary" fullWidth icon="mail">
                    Email us instead
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
