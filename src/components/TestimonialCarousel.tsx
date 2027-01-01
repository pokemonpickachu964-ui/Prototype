import { Carousel } from './Carousel';
import { Icon } from './Icon';
import type { Journey } from '../data/journeys';

export function JourneyCarousel({ items }: { items: Journey[] }) {
  return (
    <Carousel
      items={items}
      label="Example student journeys"
      autoAdvanceMs={9000}
      renderItem={(t) => (
        <figure className="testimonial" style={{ margin: 0 }}>
          <span className="testimonial__quote-mark" aria-hidden="true">
            <Icon name="quote" size={30} />
          </span>
          <blockquote style={{ margin: 0 }}>
            <p className="testimonial__quote">“{t.quote}”</p>
          </blockquote>
          <figcaption className="testimonial__meta">
            <span>
              <span className="testimonial__name">{t.audience}</span>
            </span>
            <span className="testimonial__tag" style={{ marginLeft: 'auto' }}>
              {t.focus}
            </span>
          </figcaption>
        </figure>
      )}
    />
  );
}
