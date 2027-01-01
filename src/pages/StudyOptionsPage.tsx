import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  studyOptions,
  countryOptions,
  levelOptions,
  modeOptions,
  intakeOptions,
  destinationCards,
  type StudyOption,
} from '../data/studyOptions';
import { Icon } from '../components/Icon';
import { Button } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState, ErrorState, Spinner } from '../components/StatusMessage';
import { CtaBand } from '../components/CtaBand';
import { SmartImage } from '../components/SmartImage';
import { formatDuration, formatUsd } from '../lib/format';

type Status = 'loading' | 'ready' | 'error';

const sortOptions = [
  { value: 'course', label: 'Course (A–Z)' },
  { value: 'country', label: 'Country (A–Z)' },
  { value: 'feeAsc', label: 'Fee: low to high' },
  { value: 'feeDesc', label: 'Fee: high to low' },
  { value: 'duration', label: 'Duration: shortest' },
] as const;

/** Loads the study-option listings. */
function fetchOptions(delayMs = 550): Promise<StudyOption[]> {
  return new Promise((resolve) => setTimeout(() => resolve(studyOptions), delayMs));
}

export default function StudyOptionsPage() {
  const [params, setParams] = useSearchParams();

  const [query, setQuery] = useState(params.get('q') ?? '');
  const [country, setCountry] = useState(params.get('country') ?? 'All');
  const [level, setLevel] = useState(params.get('level') ?? 'All');
  const [mode, setMode] = useState('All');
  const [intake, setIntake] = useState('All');
  const [sort, setSort] = useState<(typeof sortOptions)[number]['value']>('course');

  const [status, setStatus] = useState<Status>('loading');
  const [data, setData] = useState<StudyOption[]>([]);
  const [attempt, setAttempt] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    fetchOptions()
      .then((rows) => {
        if (cancelled) return;
        setData(rows);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = data.filter((o) => {
      if (country !== 'All' && o.country !== country) return false;
      if (level !== 'All' && o.level !== level) return false;
      if (mode !== 'All' && o.mode !== mode) return false;
      if (intake !== 'All' && o.intake !== intake) return false;
      if (!q) return true;
      return [o.course, o.country, o.city, o.level, o.mode, o.language, ...o.tags]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    const sorted = [...filtered];
    switch (sort) {
      case 'country':
        sorted.sort((a, b) => a.country.localeCompare(b.country) || a.course.localeCompare(b.course));
        break;
      case 'feeAsc':
        sorted.sort((a, b) => a.feeRangeUsd[0] - b.feeRangeUsd[0]);
        break;
      case 'feeDesc':
        sorted.sort((a, b) => b.feeRangeUsd[1] - a.feeRangeUsd[1]);
        break;
      case 'duration':
        sorted.sort((a, b) => a.durationYears - b.durationYears);
        break;
      default:
        sorted.sort((a, b) => a.course.localeCompare(b.course));
    }
    return sorted;
  }, [data, query, country, level, mode, intake, sort]);

  const hasFilters =
    query !== '' || country !== 'All' || level !== 'All' || mode !== 'All' || intake !== 'All';

  const clearAll = () => {
    setQuery('');
    setCountry('All');
    setLevel('All');
    setMode('All');
    setIntake('All');
    setParams({});
  };

  // Deep links from path tabs and destination cards set search, level and country.
  useEffect(() => {
    const c = params.get('country');
    if (c) setCountry(c);
    const l = params.get('level');
    if (l) setLevel(l);
    const q = params.get('q');
    if (q) setQuery(q);
  }, [params]);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'Study options' }]} />
          <span className="eyebrow">Study options</span>
          <h1>Explore programmes by country, level and mode</h1>
          <p className="lead">
            Use the filters to narrow things down, then compare entry requirements, duration
            and costs side by side before choosing where to apply.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          {/* Filter bar */}
          <div className="filter-bar" role="search" aria-label="Filter study options">
            <div className="filter-bar__row">
              <div className="filter-bar__search">
                <Icon name="search" size={18} />
                <label htmlFor="so-query" className="sr-only">
                  Search courses, countries or cities
                </label>
                <input
                  id="so-query"
                  type="search"
                  className="form-input"
                  placeholder="Search course, country or city"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                />
              </div>

              <div className="select-wrap">
                <label htmlFor="so-country" className="sr-only">
                  Country
                </label>
                <select
                  id="so-country"
                  className="form-select"
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    setParams(e.target.value === 'All' ? {} : { country: e.target.value });
                  }}
                >
                  <option value="All">All countries</option>
                  {countryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <Icon name="chevronDown" size={18} />
              </div>

              <div className="select-wrap">
                <label htmlFor="so-level" className="sr-only">
                  Degree level
                </label>
                <select id="so-level" className="form-select" value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="All">All levels</option>
                  {levelOptions.map((l) => (
                    <option key={l} value={l}>
                      {l === 'UG' ? 'Undergraduate' : l === 'PG' ? 'Postgraduate' : l}
                    </option>
                  ))}
                </select>
                <Icon name="chevronDown" size={18} />
              </div>

              <div className="select-wrap">
                <label htmlFor="so-mode" className="sr-only">
                  Study mode
                </label>
                <select id="so-mode" className="form-select" value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="All">All modes</option>
                  {modeOptions.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <Icon name="chevronDown" size={18} />
              </div>
            </div>

            <div className="filter-bar__row" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="select-wrap">
                <label htmlFor="so-intake" className="sr-only">
                  Intake
                </label>
                <select id="so-intake" className="form-select" value={intake} onChange={(e) => setIntake(e.target.value)}>
                  <option value="All">All intakes</option>
                  {intakeOptions.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
                <Icon name="chevronDown" size={18} />
              </div>

              <div className="select-wrap">
                <label htmlFor="so-sort" className="sr-only">
                  Sort results
                </label>
                <select id="so-sort" className="form-select" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
                  {sortOptions.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <Icon name="chevronDown" size={18} />
              </div>
            </div>

            <div className="filter-bar__footer">
              <p className="filter-count" aria-live="polite">
                {status === 'loading' ? (
                  'Loading options…'
                ) : (
                  <>
                    Showing <strong>{results.length}</strong> of {data.length || studyOptions.length} programmes
                    {hasFilters ? ' (filters applied)' : ''}
                  </>
                )}
              </p>
              <div className="cluster">
                <Button variant="ghost" size="sm" onClick={clearAll} disabled={!hasFilters}>
                  Clear filters
                </Button>
              </div>
            </div>
          </div>

          {/* Results */}
          <div ref={listRef} style={{ marginTop: '1.75rem' }}>
            {status === 'loading' && (
              <div className="empty-state">
                <Spinner label="Loading study options" />
                <h3>Loading study options…</h3>
                <p>Loading programmes — this takes just a moment.</p>
              </div>
            )}

            {status === 'error' && (
              <ErrorState
                title="We could not load the study options"
                onRetry={() => setAttempt((a) => a + 1)}
              >
                Please check your connection and try again. If the problem continues, contact
                us and we will help you find the options you need.
              </ErrorState>
            )}

            {status === 'ready' && results.length === 0 && (
              <EmptyState
                title="No options match those filters"
                action={
                  <Button variant="secondary" size="sm" onClick={clearAll}>
                    Clear all filters
                  </Button>
                }
              >
                Try widening the country or level, or search a different keyword. Some
                combinations have no programmes, even with {data.length} listings to choose from.
              </EmptyState>
            )}

            {status === 'ready' && results.length > 0 && (
              <div className="grid grid--3">
                {results.map((o, i) => (
                  <Reveal key={o.id} delay={Math.min(i, 6) * 40}>
                    <article className="listing-card" aria-labelledby={`${o.id}-title`}>
                      <div className="listing-card__media">
                        <SmartImage
                          src={o.image}
                          alt={
                            o.city === 'Online'
                              ? `Student studying online with a laptop in ${o.country}`
                              : `University campus scene in ${o.city}, ${o.country}`
                          }
                          width={800}
                          height={450}
                        />
                      </div>
                      <div className="listing-card__top">
                        <div>
                          <h2 id={`${o.id}-title`} className="listing-card__course">
                            {o.course}
                          </h2>
                          <p className="listing-card__country">
                            <Icon name="mapPin" size={14} /> {o.city}, {o.country}
                          </p>
                        </div>
                        <div className="listing-card__fee">
                          <strong>{formatUsd(o.feeRangeUsd)}</strong>
                          <span>per year</span>
                        </div>
                      </div>

                      <div className="card__badge-row">
                        <span className="chip chip--teal">{o.level === 'UG' ? 'Undergraduate' : o.level === 'PG' ? 'Postgraduate' : o.level}</span>
                        <span className="chip">{o.mode}</span>
                        <span className="chip">{o.intake} intake</span>
                        <span className="chip">{formatDuration(o.durationYears)}</span>
                        <span className="chip">{o.language}</span>
                      </div>

                      <p className="listing-card__notes">{o.entryNotes}</p>

                      <div className="listing-card__foot">
                        <Button to={`/contact?interest=${encodeURIComponent(o.course)}`} variant="ghost" size="sm" icon="arrowRight">
                          Ask about this
                        </Button>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Destinations */}
      <section className="section section--sand">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Destinations to compare</span>
            <h2>Where these programmes are based</h2>
            <p className="lead">
              Filter the catalogue by any of these countries, or read a short briefing on what
              makes each one different.
            </p>
          </div>
          <div className="grid grid--3">
            {destinationCards.map((d, i) => (
              <Reveal key={d.country} delay={i * 50}>
                <div className="card">
                  <div className="card__media">
                    <SmartImage src={d.image} alt="" width={800} height={500} />
                  </div>
                  <h3 className="card__title">{d.country}</h3>
                  <p className="card__text">{d.blurb}</p>
                  <ul className="card__list">
                    {d.highlights.map((h) => (
                      <li key={h}>
                        <Icon name="check" size={15} /> {h}
                      </li>
                    ))}
                  </ul>
                  <div className="card__footer">
                    <Button
                      to={`/study-options?country=${encodeURIComponent(d.country)}`}
                      variant="ghost"
                      size="sm"
                      icon="arrowRight"
                    >
                      View programmes
                    </Button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Want a shortlist built around your actual situation?"
        body="The listings above are a starting point. A consultation turns them into a shortlist built around your marks, budget and subjects."
      />
    </>
  );
}
