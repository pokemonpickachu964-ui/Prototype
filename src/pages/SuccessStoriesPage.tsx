import { journeys } from '../data/journeys';
import { Icon } from '../components/Icon';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';
import { SectionHeader } from '../components/SectionHeader';
import { JourneyCarousel } from '../components/TestimonialCarousel';
import { CtaBand } from '../components/CtaBand';

export default function SuccessStoriesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'Success stories' }]} />
          <span className="eyebrow">Student journeys</span>
          <h1>Starting points, and how guidance helps</h1>
          <p className="lead">
            Students come to us at different stages — unsure where to start, preparing
            documents, or weighing offers. These journeys show the kind of questions a
            consultation can help answer.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ maxWidth: '52rem', margin: '0 auto' }}>
            <JourneyCarousel items={journeys} />
          </div>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container">
          <SectionHeader
            eyebrow="All journeys"
            title="The same starting points, in full"
            lead="A readable list for anyone who prefers not to use the carousel."
            align="center"
          />
          <div className="grid grid--2" style={{ maxWidth: '62rem', margin: '0 auto' }}>
            {journeys.map((t, i) => (
              <Reveal key={t.id} delay={(i % 2) * 60}>
                <figure className="testimonial" style={{ margin: 0 }}>
                  <span className="testimonial__quote-mark" aria-hidden="true">
                    <Icon name="quote" size={26} />
                  </span>
                  <blockquote style={{ margin: 0 }}>
                    <p className="testimonial__quote" style={{ fontSize: '1.05rem' }}>
                      “{t.quote}”
                    </p>
                  </blockquote>
                  <figcaption className="testimonial__meta">
                    <span className="testimonial__name">{t.audience}</span>
                    <span className="testimonial__tag" style={{ marginLeft: 'auto' }}>
                      {t.focus}
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          <div className="callout" style={{ maxWidth: '52rem', margin: '2rem auto 0' }}>
            <strong>How we talk about outcomes:</strong> we do not publish admission or visa
            guarantees, placement statistics, or claims we cannot support. Guidance helps you
            prepare and decide — outcomes are decided by institutions and authorities.
          </div>
        </div>
      </section>

      <CtaBand
        title="Want to know what honest guidance feels like?"
        body="The first consultation is free and without obligation. Leave with a plan, whether or not you continue."
      />
    </>
  );
}
