import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

interface CarouselProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  label: string;
  /** ms before auto-advance; 0 disables autoplay. */
  autoAdvanceMs?: number;
  className?: string;
}

/**
 * Keyboard-accessible carousel: arrow keys move between slides, Home/End jump
 * to first/last, and controls are real buttons with aria-labels.
 */
export function Carousel<T>({
  items,
  renderItem,
  label,
  autoAdvanceMs = 0,
  className = '',
}: CarouselProps<T>) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;
  const liveRef = useRef<HTMLDivElement>(null);

  const go = useCallback(
    (next: number) => {
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (!autoAdvanceMs || paused || count < 2) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), autoAdvanceMs);
    return () => window.clearInterval(t);
  }, [autoAdvanceMs, paused, count]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      go(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      go(count - 1);
    }
  };

  return (
    <div
      className={`carousel ${className}`.trim()}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="carousel__viewport">
        <div
          className="carousel__track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {items.map((item, i) => (
            <div
              key={i}
              className="carousel__slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={i !== index}
            >
              {renderItem(item, i)}
            </div>
          ))}
        </div>
      </div>

      <div className="carousel__controls">
        <button
          type="button"
          className="carousel__btn"
          onClick={() => go(index - 1)}
          aria-label="Previous slide"
        >
          <Icon name="arrowLeft" size={18} />
        </button>

        <div className="carousel__dots" role="tablist" aria-label="Choose slide">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Go to slide ${i + 1}`}
              className={`carousel__dot ${i === index ? 'is-active' : ''}`}
              onClick={() => go(i)}
            />
          ))}
        </div>

        <button
          type="button"
          className="carousel__btn"
          onClick={() => go(index + 1)}
          aria-label="Next slide"
        >
          <Icon name="arrowRight" size={18} />
        </button>
      </div>

      <div className="sr-only" aria-live="polite" ref={liveRef}>
        Showing slide {index + 1} of {count}
      </div>
    </div>
  );
}
