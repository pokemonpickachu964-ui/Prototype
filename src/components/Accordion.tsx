import { useId, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  meta?: string;
}

interface AccordionProps {
  items: AccordionItem[];
  /** Allow more than one panel open at a time (default: single-open). */
  allowMultiple?: boolean;
  defaultOpen?: string[];
  className?: string;
}

/**
 * Accessible accordion built on buttons + aria-expanded + region semantics.
 * Fully keyboard operable (Tab to each header, Enter/Space to toggle).
 */
export function Accordion({ items, allowMultiple = false, defaultOpen = [], className = '' }: AccordionProps) {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpen);
  const baseId = useId().replace(/:/g, '');

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (allowMultiple) {
        return isOpen ? prev.filter((x) => x !== id) : [...prev, id];
      }
      return isOpen ? [] : [id];
    });
  };

  return (
    <div className={`accordion ${className}`.trim()}>
      {items.map((item, i) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `${baseId}-panel-${i}`;
        const buttonId = `${baseId}-button-${i}`;
        return (
          <div key={item.id} className={`accordion__item ${isOpen ? 'is-open' : ''}`}>
            <h3 className="accordion__heading">
              <button
                id={buttonId}
                type="button"
                className="accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
              >
                <span className="accordion__title">
                  {item.title}
                  {item.meta && <span className="accordion__meta">{item.meta}</span>}
                </span>
                <Icon name="chevronDown" size={20} className="accordion__chevron" />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="accordion__panel"
              hidden={!isOpen}
            >
              <div className="accordion__panel-inner">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
