import { adviserRoles, brand } from '../data/site';
import { Icon } from '../components/Icon';
import { Button } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { SectionHeader } from '../components/SectionHeader';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CtaBand } from '../components/CtaBand';
import { SmartImage } from '../components/SmartImage';

const principles = [
  {
    title: 'Options before persuasion',
    body: 'We present the options that genuinely fit, including the ones that earn us nothing.',
  },
  {
    title: 'Sources you can check',
    body: 'Every figure we quote points to a public source and a date. If it cannot be checked, we say so.',
  },
  {
    title: 'The student’s decision',
    body: 'Parents, students and advisers all have a voice. The final choice belongs to the student.',
  },
  {
    title: 'No outcome guarantees',
    body: 'Admissions and visas are decided by institutions and governments. We never promise a result.',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'About' }]} />
          <span className="eyebrow">About Northbridge</span>
          <h1>A small team with a simple rule: be useful, be honest</h1>
          <p className="lead">
            Northbridge began as a question from a family friend: why is choosing a course so
            much harder than it needs to be? We built our answer around clarity, and we have
            kept it that way.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <Reveal>
            <span className="eyebrow">Our mission</span>
            <h2 style={{ marginTop: '0.85rem' }}>
              Help every student choose a course they understand and can afford
            </h2>
            <p className="lead" style={{ marginTop: '1rem' }}>
              Too much of admissions advice is a sales pitch wearing a friendly face. We take the
              opposite position: a clear explanation of what each option involves, what it costs,
              and what it realistically leads to.
            </p>
            <p className="muted" style={{ marginTop: '1rem', lineHeight: 1.7 }}>
              That means we sometimes tell clients not to apply, not to spend, or not to go — and
              we explain why. It also means the families who do work with us know exactly what
              they are paying for.
            </p>
            <div className="callout" style={{ marginTop: '1.5rem' }}>
              <strong>Our promise in brief:</strong> at {brand.name}, clear options, honest
              costs, and no guaranteed outcomes. If an option is not right for you, we will say
              so and explain why.
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SmartImage
              src="/images/about-advisors.jpg"
              alt="Northbridge advisers planning a student shortlist together"
              width={1200}
              height={900}
            />
          </Reveal>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container">
          <SectionHeader
            eyebrow="What we stand for"
            title="Four principles, no fine print"
          />
          <div className="grid grid--2">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={i * 60}>
                <div className="card">
                  <h3 className="card__title">{p.title}</h3>
                  <p className="card__text">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="The team"
            title="Advisers you will actually talk to"
            lead="Four specialist roles cover the journey from first shortlist to first term, so the right expertise is involved at each stage."
            split
            actions={
              <Button to="/contact" variant="secondary" icon="chat">
                Talk to an adviser
              </Button>
            }
          />
          <div className="grid grid--4">
            {adviserRoles.map((a, i) => (
              <Reveal key={a.id} delay={i * 60}>
                <div className="card" style={{ height: '100%' }}>
                  <span className="card__icon" aria-hidden="true">
                    <Icon name={a.icon} size={24} />
                  </span>
                  <h3 className="card__title" style={{ fontSize: '1.05rem' }}>
                    {a.title}
                  </h3>
                  <p className="testimonial__tag">{a.subtitle}</p>
                  <p className="card__text">{a.bio}</p>
                  <div className="card__badge-row">
                    {a.focus.map((f) => (
                      <span key={f} className="chip">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container">
          <SectionHeader
            eyebrow="Our approach"
            title="How a typical engagement runs"
          />
          <ol className="timeline" style={{ listStyle: 'none', maxWidth: '44rem' }}>
            {[
              {
                date: 'Week 0',
                title: 'Listen first',
                body: 'A free call about your background, interests, budget and deadlines. We take notes, not notes about selling you something.',
              },
              {
                date: 'Week 1',
                title: 'Map the options',
                body: 'We build a shortlist with reasons for and against each option, and share the sources behind every figure.',
              },
              {
                date: 'Weeks 2–6',
                title: 'Prepare together',
                body: 'Statements, documents and references move through review cycles with a shared deadline calendar.',
              },
              {
                date: 'Weeks 6–10',
                title: 'Practice and submit',
                body: 'Mock interviews, a final consistency check, and submissions you approve before anything is sent.',
              },
              {
                date: 'Decision time',
                title: 'Compare and choose',
                body: 'Offers compared side by side on cost, curriculum and fit. We help you decide; we do not decide for you.',
              },
            ].map((s) => (
              <li key={s.date} className="timeline__item">
                <span className="timeline__date">{s.date}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand
        title="Want to know how we would approach your situation?"
        body="The first conversation is free, and it is useful whether or not you ever pay us anything."
      />
    </>
  );
}
