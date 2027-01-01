import { Link } from 'react-router-dom';
import { brand } from '../data/site';

/** Original mark: a bridge arch over an open book, drawn with strokes. */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 24c5-9 10.5-13 16-13s11 4 16 13"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M8 30c4-7 8.5-10 12-10s8 3 12 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M6 33h28"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="20" cy="10" r="2.4" fill="currentColor" />
    </svg>
  );
}

export function Logo({ variant = 'default' }: { variant?: 'default' | 'light' }) {
  const color = variant === 'light' ? '#ffffff' : 'var(--teal)';
  return (
    <Link
      to="/"
      className="logo"
      style={{ color, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}
      aria-label={`${brand.name} — home`}
    >
      <LogoMark />
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: '1.05rem',
            letterSpacing: '-0.01em',
            color: variant === 'light' ? '#fff' : 'var(--ink)',
          }}
        >
          Northbridge
        </span>
        <span
          style={{
            fontSize: '0.63rem',
            fontWeight: 700,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: variant === 'light' ? '#a5d8cf' : 'var(--muted)',
          }}
        >
          Education
        </span>
      </span>
    </Link>
  );
}
