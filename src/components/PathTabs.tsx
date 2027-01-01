import { useRef, useState } from 'react';
import { Button } from './Button';
import { Icon } from './Icon';
import { SmartImage } from './SmartImage';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface PathTab {
  id: string;
  label: string;
  title: string;
  image: string;
  imageAlt: string;
  body: string;
  points: string[];
  chips: string[];
  ctaLabel: string;
  ctaTo: string;
}

const tabs: PathTab[] = [
  {
    id: 'schools',
    label: 'School pathways',
    title: 'Foundations that lead somewhere',
    image: '/images/path-schools.jpg',
    imageAlt: 'School students walking and talking across a sunny campus courtyard',
    body: 'Not sure a direct degree route is the right start? Foundation and pathway years bridge gaps in subjects or grades, then step into undergraduate study with confidence.',
    points: [
      'Foundation years in engineering, business and science',
      'Subject bridging where a prerequisite is missing',
      'A gentler first year, with a clear route onward',
    ],
    chips: ['Foundation', 'Undergraduate routes', 'All intakes'],
    ctaLabel: 'Explore school pathways',
    ctaTo: '/study-options?level=Foundation',
  },
  {
    id: 'engineering',
    label: 'Engineering & tech',
    title: 'Build, code and design what is next',
    image: '/images/path-engineering.jpg',
    imageAlt: 'Engineering students collaborating around a robotics project in a modern lab',
    body: 'From computer science to mechanical and data programmes, compare engineering and technology routes by curriculum, entry requirements and total cost — in India and abroad.',
    points: [
      'B.Sc. and B.Eng. routes with mathematics at the core',
      'Data science and AI at master level, on campus or online',
      'Low-tuition engineering options in Germany',
    ],
    chips: ['Computer Science', 'Data & AI', 'Engineering'],
    ctaLabel: 'Explore engineering & tech',
    ctaTo: '/study-options?q=Engineering',
  },
  {
    id: 'business',
    label: 'Business & management',
    title: 'Leadership, finance and enterprise',
    image: '/images/path-business.jpg',
    imageAlt: 'Graduate business students discussing around tables in a bright modern atrium',
    body: 'MBA, finance, analytics and international business — weigh programme length, work experience expectations and total investment before you commit.',
    points: [
      'One-year and two-year master options compared honestly',
      'Graduate certificates for focused, faster upskilling',
      'Part-time and hybrid routes for working professionals',
    ],
    chips: ['MBA', 'Finance', 'Business Analytics'],
    ctaLabel: 'Explore business programmes',
    ctaTo: '/study-options?q=Business',
  },
  {
    id: 'abroad',
    label: 'Study abroad',
    title: 'Six destinations, one clear shortlist',
    image: '/images/destination-uk.jpg',
    imageAlt: 'Students strolling across a historic university courtyard with a green lawn',
    body: 'Canada, the UK, Australia, Germany, Ireland and India each come with different costs, intakes and work rules. Compare them against your budget and timeline — not just rankings.',
    points: [
      'Country-by-country cost and intake comparisons',
      'Online, hybrid and on-campus routes side by side',
      'A shortlist built around your marks and budget',
    ],
    chips: ['Canada', 'United Kingdom', 'Australia', 'Germany'],
    ctaLabel: 'Browse destinations',
    ctaTo: '/study-options',
  },
];

export function PathTabs() {
  const [activeId, setActiveId] = useState(tabs[0].id);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(0, tabs.findIndex((tab) => tab.id === activeId));
  const active = tabs[activeIndex];

  const activate = (index: number, focus = false) => {
    const next = (index + tabs.length) % tabs.length;
    setActiveId(tabs[next].id);
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      activate(activeIndex + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activate(activeIndex - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      activate(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      activate(tabs.length - 1, true);
    }
  };

  return (
    <section className="section" aria-labelledby="paths-heading">
      <div className="container">
        <SectionHeader
          eyebrow="Choose your path"
          title="Four routes into your future"
          lead="Start with the kind of study that fits you, then compare programmes by cost, curriculum and entry requirements."
        />

        <Reveal>
          <div
            className="path-tabs__list"
            role="tablist"
            aria-label="Study paths"
            onKeyDown={onKeyDown}
          >
            {tabs.map((tab, i) => (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`path-tab-${tab.id}`}
                aria-selected={tab.id === activeId}
                aria-controls={`path-panel-${tab.id}`}
                tabIndex={tab.id === activeId ? 0 : -1}
                className="path-tab"
                onClick={() => setActiveId(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            key={active.id}
            role="tabpanel"
            id={`path-panel-${active.id}`}
            aria-labelledby={`path-tab-${active.id}`}
            tabIndex={0}
            className="path-panel"
          >
            <div className="path-panel__media">
              <SmartImage src={active.image} alt={active.imageAlt} width={1200} height={900} />
            </div>
            <div className="path-panel__body">
              <h3 style={{ fontSize: 'var(--fs-2xl)' }}>{active.title}</h3>
              <p className="muted" style={{ lineHeight: 1.7 }}>
                {active.body}
              </p>
              <ul className="path-panel__steps">
                {active.points.map((point) => (
                  <li key={point}>
                    <Icon name="check" size={16} /> {point}
                  </li>
                ))}
              </ul>
              <div className="card__badge-row" aria-hidden="true">
                {active.chips.map((chip) => (
                  <span key={chip} className="chip chip--teal">
                    {chip}
                  </span>
                ))}
              </div>
              <Button to={active.ctaTo} icon="arrowRight">
                {active.ctaLabel}
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
