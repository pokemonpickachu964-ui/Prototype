import type { ReactNode } from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  align?: 'left' | 'center';
  split?: boolean;
  actions?: ReactNode;
  id?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  lead,
  align = 'left',
  split = false,
  actions,
  id,
}: SectionHeaderProps) {
  return (
    <div
      className={`section-header ${align === 'center' ? 'section-header--center' : ''} ${
        split ? 'section-header--split' : ''
      }`.trim()}
    >
      <div className="stack" style={{ gap: '0.85rem' }}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 id={id}>{title}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {actions && <div className="cluster">{actions}</div>}
    </div>
  );
}
