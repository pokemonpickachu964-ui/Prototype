import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { guides, guideAreas, type Guide } from '../data/guides';
import { Icon, type IconName } from '../components/Icon';
import { Button } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/StatusMessage';
import { SmartImage } from '../components/SmartImage';
import { CtaBand } from '../components/CtaBand';

function GuideCard({ guide, onOpen }: { guide: Guide; onOpen: (g: Guide) => void }) {
  return (
    <article className="article-card">
      <div className="article-card__media">
        <SmartImage src={guide.image} alt={guide.imageAlt} width={800} height={450} />
      </div>
      <div className="article-card__body">
        <div className="article-card__meta">
          <span className="chip chip--teal">{guide.area}</span>
          <Icon name={guide.icon as IconName} size={16} />
        </div>
        <h2 className="article-card__title">{guide.title}</h2>
        <p className="article-card__excerpt">{guide.summary}</p>
        <button
          type="button"
          className="article-card__foot"
          style={{ background: 'none', border: 0, padding: 0, textAlign: 'left' }}
          onClick={() => onOpen(guide)}
          aria-label={`Open guide: ${guide.title}`}
        >
          Open guide <Icon name="arrowRight" size={15} />
        </button>
      </div>
    </article>
  );
}

export default function ResourcesPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('All');
  const [openGuide, setOpenGuide] = useState<Guide | null>(null);
  const articleRef = useRef<HTMLDivElement>(null);

  const activeGuide = openGuide ?? guides.find((g) => g.id === params.get('guide')) ?? null;

  useEffect(() => {
    if (activeGuide) articleRef.current?.focus({ preventScroll: false });
  }, [activeGuide]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((g) => {
      if (area !== 'All' && g.area !== area) return false;
      if (!q) return true;
      return `${g.title} ${g.summary} ${g.area} ${g.points.join(' ')}`.toLowerCase().includes(q);
    });
  }, [query, area]);

  const openArticle = (g: Guide) => {
    setOpenGuide(g);
    setParams({ guide: g.id }, { replace: true });
  };

  const closeArticle = () => {
    setOpenGuide(null);
    setParams({}, { replace: true });
  };

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'Resources' }]} />
          <span className="eyebrow">Resources</span>
          <h1>Guides that help you decide</h1>
          <p className="lead">
            Practical guidance on choosing courses, planning applications and funding study —
            written to help you make informed decisions, then confirm the details that matter
            with the institution.
          </p>
        </div>
      </section>

      {activeGuide ? (
        <section className="section">
          <div className="container">
            <div className="legal-body" ref={articleRef} tabIndex={-1}>
              <Breadcrumbs
                items={[{ label: 'Resources', to: '/resources' }, { label: activeGuide.title }]}
              />
              <div className="article-card__meta" style={{ marginTop: '0.5rem' }}>
                <span className="chip chip--teal">{activeGuide.area}</span>
              </div>
              <h1 style={{ fontSize: 'var(--fs-2xl)', marginTop: '0.75rem' }}>{activeGuide.title}</h1>
              <p className="lead" style={{ marginTop: '1rem' }}>{activeGuide.summary}</p>
              <div className="card__media" style={{ marginTop: '1.5rem' }}>
                <SmartImage src={activeGuide.image} alt={activeGuide.imageAlt} width={1200} height={675} />
              </div>
              <h2 style={{ fontSize: '1.25rem', marginTop: '1.5rem' }}>Checklist</h2>
              <ul className="card__list" style={{ marginTop: '0.5rem', fontSize: '0.95rem' }}>
                {activeGuide.points.map((point) => (
                  <li key={point}>
                    <Icon name="check" size={16} /> {point}
                  </li>
                ))}
              </ul>
              <div className="divider" style={{ marginBlock: '1rem' }} />
              {activeGuide.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              <div className="cluster" style={{ marginTop: '1.5rem' }}>
                <Button variant="secondary" icon="arrowLeft" onClick={closeArticle}>
                  Back to all guides
                </Button>
                <Button to="/contact" icon="calendarCheck">
                  Book a free consultation
                </Button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="section">
          <div className="container">
            <div className="filter-bar" role="search" aria-label="Search guides">
              <div className="filter-bar__row" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
                <div className="filter-bar__search">
                  <Icon name="search" size={18} />
                  <label htmlFor="res-query" className="sr-only">
                    Search guides
                  </label>
                  <input
                    id="res-query"
                    type="search"
                    className="form-input"
                    placeholder="Search by topic"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoComplete="off"
                  />
                </div>
                <div className="select-wrap">
                  <label htmlFor="res-area" className="sr-only">
                    Guide area
                  </label>
                  <select
                    id="res-area"
                    className="form-select"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  >
                    <option value="All">All areas</option>
                    {guideAreas.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevronDown" size={18} />
                </div>
              </div>
              <div className="filter-bar__footer">
                <p className="filter-count" aria-live="polite">
                  Showing <strong>{results.length}</strong> of {guides.length} guides
                </p>
                {(query !== '' || area !== 'All') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setQuery('');
                      setArea('All');
                    }}
                  >
                    Clear search
                  </Button>
                )}
              </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
              {results.length === 0 ? (
                <EmptyState
                  title="No guides match that search"
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setQuery('');
                        setArea('All');
                      }}
                    >
                      Clear search
                    </Button>
                  }
                >
                  Try a shorter keyword or a different area.
                </EmptyState>
              ) : (
                <div className="grid grid--3">
                  {results.map((g, i) => (
                    <Reveal key={g.id} delay={Math.min(i, 6) * 40}>
                      <GuideCard guide={g} onOpen={openArticle} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        title="Prefer to talk it through instead of reading?"
        body="A 45-minute consultation turns generic advice into a plan with your deadlines on it."
      />
    </>
  );
}
