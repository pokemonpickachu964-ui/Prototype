import { Link } from 'react-router-dom';
import { brand, services, steps } from '../data/site';
import { destinationCards } from '../data/studyOptions';
import { journeys } from '../data/journeys';
import { Icon, type IconName } from '../components/Icon';
import { Button } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { SectionHeader } from '../components/SectionHeader';
import { JourneyCarousel } from '../components/TestimonialCarousel';
import { FaqSection } from '../components/FaqSection';
import { CtaBand } from '../components/CtaBand';
import { PathTabs } from '../components/PathTabs';
import { SmartImage } from '../components/SmartImage';

const heroStats: Array<{ value: string; label: string }> = [
  { value: '20', label: 'Study pathways to explore' },
  { value: '6', label: 'Service lines' },
  { value: '5', label: 'Step guidance process' },
  { value: '45 min', label: 'Free first consultation' },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="hero">
        <div className="container hero__grid">
          <Reveal className="hero__copy">
            <span className="eyebrow">Admissions guidance for students &amp; families</span>
            <h1 className="hero__title">
              Find the right course, then apply with <em>confidence</em>.
            </h1>
            <p className="hero__lead">
              Northbridge helps you compare study options across countries and course levels,
              prepare a strong, honest application, and decide with clear numbers — without
              promises we cannot keep.
            </p>
            <div className="hero__ctas">
              <Button to="/contact" size="lg" icon="calendarCheck">
                Book a free consultation
              </Button>
              <Button to="/study-options" variant="secondary" size="lg" icon="search">
                Explore study options
              </Button>
            </div>
            <p className="hero__note">
              <Icon name="info" size={16} />
              <span>
                Free first consultation, with no obligation to continue.
              </span>
            </p>
          </Reveal>

          <Reveal delay={120} className="hero__media">
            <SmartImage
              src="/images/hero-consultation.jpg"
              alt="An adviser and two students reviewing course brochures together at a library table"
              eager
              width={1200}
              height={900}
            />
            <div className="hero__card">
              <span className="hero__card-icon" aria-hidden="true">
                <Icon name="shield" size={20} />
              </span>
              <p>
                <strong>No guaranteed-admission claims</strong>
                Every shortlist explains the trade-offs, including the options we would not choose.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="hero__stats">
          <div className="container hero__stats-inner">
            {heroStats.map((s) => (
              <div key={s.label} className="hero__stat">
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
            <p className="hero__stat-note">
              Explore 20 pathways across undergraduate, postgraduate and short-course levels.
            </p>
          </div>
        </div>
      </section>

      <PathTabs />

      {/* ---------------- Services overview ---------------- */}
      <section className="section" aria-labelledby="services-overview">
        <div className="container">
          <SectionHeader
            eyebrow="What we help with"
            title="Guidance at every stage of the decision"
            lead="Six focused services. You can use one on its own, or follow them in sequence through a full application cycle."
          />
          <div className="grid grid--3">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={i * 60}>
                <Link to={`/services#${s.id}`} className="card card--link">
                  <span className="card__icon" aria-hidden="true">
                    <Icon name={s.icon as IconName} size={24} />
                  </span>
                  <h3 className="card__title">{s.title}</h3>
                  <p className="card__text">{s.summary}</p>
                  <span className="card__footer">
                    Learn more <Icon name="arrowRight" size={16} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Destinations ---------------- */}
      <section className="section section--sand" aria-labelledby="destinations-heading">
        <div className="container">
          <SectionHeader
            eyebrow="Where you could study"
            title="Six destinations, explained plainly"
            lead="Each country has its own costs, intakes and work rules. We compare them against your budget and timeline rather than ranking them."
            split
            actions={
              <Button to="/study-options" variant="secondary" icon="filter">
                Filter all options
              </Button>
            }
          />
          <div className="grid grid--3">
            {destinationCards.map((d, i) => (
              <Reveal key={d.country} delay={i * 60}>
                <Link to={`/study-options?country=${encodeURIComponent(d.country)}`} className="destination-card">
                  <SmartImage src={d.image} alt="" width={800} height={600} />
                  <div className="destination-card__body">
                    <h3>{d.country}</h3>
                    <p>{d.blurb}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="section" aria-labelledby="how-heading">
        <div className="container">
          <SectionHeader
            eyebrow="The process"
            title="Five steps, one shared calendar"
            lead="No mystery, no last-minute rush. You always know what is next and who is doing it."
          />
          <ol className="steps steps--horizontal" style={{ listStyle: 'none' }}>
            {steps.map((s, i) => (
              <Reveal key={s.id} delay={i * 70} as="li">
                <div className="step">
                  <span className="step__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="step__title">{s.title}</h3>
                  <p className="step__body">{s.body}</p>
                  <p className="step__output">
                    <Icon name="check" size={15} /> {s.output}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
          <div className="cluster" style={{ marginTop: '2rem' }}>
            <Button to="/how-it-works" variant="ghost" icon="arrowRight">
              See the full student journey
            </Button>
          </div>
        </div>
      </section>

      {/* ---------------- Why us ---------------- */}
      <section className="section section--teal" aria-labelledby="why-heading">
        <div className="container two-col">
          <Reveal>
            <span className="eyebrow eyebrow--light">How we work</span>
            <h2 id="why-heading" style={{ marginTop: '0.85rem' }}>
              Advice that survives the hard questions
            </h2>
            <p style={{ color: '#cfe6e1', lineHeight: 1.7, marginTop: '0.9rem' }}>
              Anyone can hand you a list of colleges. We would rather hand you a decision you
              understand — including the reasons a popular option might be wrong for you.
            </p>
            <ul className="value-list" style={{ marginTop: '1.75rem' }}>
              <li>
                <Icon name="target" size={20} />
                <span>
                  <strong>Fit before prestige</strong>
                  <span>Curriculum, cost and lifestyle weighed alongside rankings.</span>
                </span>
              </li>
              <li>
                <Icon name="wallet" size={20} />
                <span>
                  <strong>Total cost, not just tuition</strong>
                  <span>Living costs, insurance and renewal fees included in every plan.</span>
                </span>
              </li>
              <li>
                <Icon name="shield" size={20} />
                <span>
                  <strong>No guaranteed outcomes</strong>
                  <span>We say plainly what we can and cannot influence.</span>
                </span>
              </li>
              <li>
                <Icon name="users" size={20} />
                <span>
                  <strong>One adviser, start to finish</strong>
                  <span>The person you meet first stays with you through the decision.</span>
                </span>
              </li>
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <SmartImage
              src="/images/about-advisors.jpg"
              alt="Three Northbridge advisers discussing a student's shortlist around a table"
              width={1200}
              height={900}
            />
          </Reveal>
        </div>
      </section>

      {/* ---------------- Testimonials ---------------- */}
      <section className="section" aria-labelledby="stories-heading">
        <div className="container">
          <SectionHeader
            eyebrow="Example journeys"
            title="Starting points families bring to us"
            lead="Families arrive with questions like these. Guidance turns them into a shortlist, a plan and a decision you understand."
            align="center"
          />
          <div style={{ maxWidth: '52rem', margin: '0 auto' }}>
            <JourneyCarousel items={journeys} />
          </div>
          <div className="cluster" style={{ justifyContent: 'center', marginTop: '1.75rem' }}>
            <Button to="/success-stories" variant="ghost" icon="arrowRight">
              See more journeys
            </Button>
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <FaqSection />

      {/* ---------------- Contact strip ---------------- */}
      <section className="section" aria-labelledby="contact-strip">
        <div className="container">
          <SectionHeader
            eyebrow="Talk to a person"
            title="Reach us directly"
            lead="Prefer email or a call before booking? That works too."
            align="center"
          />
          <div className="grid grid--4 contact-strip" style={{ maxWidth: '62rem', margin: '0 auto' }}>
            {[
              { icon: 'mail' as IconName, accent: 'mail', label: 'Email', value: brand.email, href: `mailto:${brand.email}` },
              { icon: 'phone' as IconName, accent: 'phone', label: 'Phone', value: brand.phone, href: `tel:${brand.phoneHref}` },
              { icon: 'clock' as IconName, accent: 'hours', label: 'Hours', value: brand.hours },
              { icon: 'mapPin' as IconName, accent: 'office', label: 'Office', value: '4th Floor, Bandra East' },
            ].map((c) => (
              <div key={c.label} className="stat-tile">
                <span className={`contact-tile-icon contact-tile-icon--${c.accent}`} aria-hidden="true">
                  <Icon name={c.icon} size={24} strokeWidth={2} />
                </span>
                <strong style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>
                  {c.label}
                </strong>
                {c.href ? (
                  <a href={c.href} style={{ color: 'var(--ink)', fontSize: '0.88rem', wordBreak: 'break-word' }}>
                    {c.value}
                  </a>
                ) : (
                  <span style={{ fontSize: '0.88rem', color: 'var(--ink-2)' }}>{c.value}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
