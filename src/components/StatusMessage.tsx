import { Icon, type IconName } from './Icon';

type Tone = 'success' | 'error' | 'info' | 'loading';

interface StatusMessageProps {
  tone: Tone;
  title: string;
  children?: React.ReactNode;
  className?: string;
}

const icons: Record<Tone, IconName> = {
  success: 'check',
  error: 'alert',
  info: 'info',
  loading: 'clock',
};

export function StatusMessage({ tone, title, children, className = '' }: StatusMessageProps) {
  return (
    <div className={`status status--${tone} ${className}`.trim()} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="status__icon" aria-hidden="true">
        {tone === 'loading' ? (
          <span className="spinner" />
        ) : (
          <Icon name={icons[tone]} size={18} />
        )}
      </span>
      <div className="status__body">
        <p className="status__title">{title}</p>
        {children && <div className="status__content">{children}</div>}
      </div>
    </div>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <span className="spinner-wrap">
      <span className="spinner" aria-hidden="true" /> <span className="sr-only">{label}</span>
    </span>
  );
}

interface EmptyStateProps {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        <Icon name="search" size={22} />
      </span>
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {action && <div className="cluster" style={{ marginTop: '1.25rem', justifyContent: 'center' }}>{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  children?: React.ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  children,
  onRetry,
  retryLabel = 'Try again',
}: ErrorStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon empty-state__icon--error" aria-hidden="true">
        <Icon name="alert" size={22} />
      </span>
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {onRetry && (
        <div className="cluster" style={{ marginTop: '1.25rem', justifyContent: 'center' }}>
          <button type="button" className="btn btn--secondary" onClick={onRetry}>
            {retryLabel}
          </button>
        </div>
      )}
    </div>
  );
}
