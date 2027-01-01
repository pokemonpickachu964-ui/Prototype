import { useMemo, useState } from 'react';
import { Accordion } from './Accordion';
import { faqs } from '../data/site';
import { EmptyState } from './StatusMessage';
import { Button } from './Button';

export function FaqSection() {
  const [category, setCategory] = useState<string>('All');
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(faqs.map((f) => f.category)))],
    [],
  );
  const items = useMemo(
    () =>
      (category === 'All' ? faqs : faqs.filter((f) => f.category === category)).map((f) => ({
        id: f.id,
        title: f.question,
        meta: f.category,
        content: <p>{f.answer}</p>,
      })),
    [category],
  );

  return (
    <section className="section" aria-labelledby="faq-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div className="stack" style={{ gap: '0.85rem' }}>
            <span className="eyebrow">Questions we hear often</span>
            <h2 id="faq-heading">Honest answers, before you commit</h2>
            <p className="lead">
              Including the questions about guarantees, fees and where our figures come from.
            </p>
          </div>
          <div className="radio-row" role="group" aria-label="Filter questions by topic">
            {categories.map((c) => (
              <label key={c} className="radio-pill">
                <input
                  type="radio"
                  name="faq-category"
                  value={c}
                  checked={category === c}
                  onChange={() => setCategory(c)}
                />
                {c}
              </label>
            ))}
          </div>
        </div>

        {items.length === 0 ? (
          <EmptyState title="No questions in this category yet">
            Try another topic.
          </EmptyState>
        ) : (
          <div style={{ maxWidth: '54rem' }}>
            <Accordion items={items} allowMultiple />
          </div>
        )}

        <div className="cluster" style={{ marginTop: '1.75rem' }}>
          <p className="muted small">Still unsure about something?</p>
          <Button to="/contact" variant="secondary" size="sm" icon="chat">
            Ask us directly
          </Button>
        </div>
      </div>
    </section>
  );
}
