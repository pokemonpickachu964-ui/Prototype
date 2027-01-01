import { steps, brand } from '../data/site';
import { Icon } from '../components/Icon';
import { Button } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SectionHeader } from '../components/SectionHeader';
import { CtaBand } from '../components/CtaBand';

const checklist = [
  'Your latest marks or transcripts, even if they are not final',
  'A rough idea of your budget for tuition and living costs',
  'Two or three subjects you genuinely enjoy',
  'Any deadlines you already know about',
  'Questions you want answered — write them down before the call',
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'How it works' }]} />
          <span className="eyebrow">The student journey</span>
          <h1>From “I have no idea” to a decision you understand</h1>
          <p className="lead">
            Five steps, one shared calendar, and a written summary after every conversation.
            Here is exactly what happens when you work with an adviser.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Step by step"
            title="What happens, in order"
          />
          <ol className="timeline" style={{ listStyle: 'none', maxWidth: '50rem' }}>
            {steps.map((s, i) => (
              <Reveal key={s.id} delay={i * 60} as="li">
                <div className="timeline__item">
                  <span className="timeline__date">Step {i + 1}</span>
                  <h2 style={{ fontSize: '1.25rem' }}>{s.title}</h2>
                  <p>{s.body}</p>
                  <p className="step__output" style={{ border: 0, padding: 0 }}>
                    <Icon name="check" size={15} /> {s.output}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container two-col">
          <Reveal>
            <span className="eyebrow">Before your first call</span>
            <h2 style={{ marginTop: '0.85rem' }}>Five things that make the first call useful</h2>
            <p className="muted" style={{ marginTop: '0.9rem', lineHeight: 1.7 }}>
              You do not need to be prepared. But if you bring these, the call will go much
              further in 45 minutes.
            </p>
            <ul className="value-list" style={{ marginTop: '1.5rem' }}>
              {checklist.map((c) => (
                <li key={c}>
                  <Icon name="check" size={20} />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <div className="form-card">
              <h2 style={{ fontSize: '1.3rem' }}>What you get after the call</h2>
              <ul className="card__list" style={{ marginTop: '1.25rem' }}>
                <li>
                  <Icon name="doc" size={16} /> A written summary of what we discussed
                </li>
                <li>
                  <Icon name="list" size={16} /> A shortlist with reasons for and against each option
                </li>
                <li>
                  <Icon name="wallet" size={16} /> A total-cost estimate, not a tuition headline
                </li>
                <li>
                  <Icon name="calendar" size={16} /> A deadline calendar you can share with family
                </li>
                <li>
                  <Icon name="shield" size={16} /> A clear, written quote if you want to continue
                </li>
              </ul>
              <div className="callout" style={{ marginTop: '1.5rem' }}>
                If we cannot help, we say so and point you somewhere useful. That happens more
                often than you would think.
              </div>
              <div className="stack" style={{ marginTop: '1.5rem' }}>
                <Button to="/contact" icon="calendarCheck" fullWidth>
                  Book a free consultation
                </Button>
                <Button href={`mailto:${brand.email}`} variant="secondary" fullWidth icon="mail">
                  Email us first
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Timelines"
            title="How long each stage usually takes"
            lead="These are typical ranges for a single application cycle. Your timeline depends on your deadlines — we agree it with you at the start."
            align="center"
          />
          <div className="grid grid--4" style={{ maxWidth: '62rem', margin: '0 auto' }}>
            {[
              { stage: 'Exploration', time: '1–2 weeks', note: 'Shortlist and fit checks' },
              { stage: 'Preparation', time: '3–6 weeks', note: 'Statements, documents, references' },
              { stage: 'Submission', time: '1–2 weeks', note: 'Final checks and sending' },
              { stage: 'Decision', time: '4–12 weeks', note: 'Waiting, then comparing offers' },
            ].map((t, i) => (
              <Reveal key={t.stage} delay={i * 60}>
                <div className="stat-tile" style={{ height: '100%' }}>
                  <span className="testimonial__tag">{t.stage}</span>
                  <strong>{t.time}</strong>
                  <span>{t.note}</span>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="muted small" style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            Timings vary by institution and intake — your adviser will agree a realistic timeline with you.
          </p>
        </div>
      </section>

      <CtaBand
        title="Ready to start at step one?"
        body="The first step is a free 45-minute call. Bring your questions; we will bring a plan."
      />
    </>
  );
}
