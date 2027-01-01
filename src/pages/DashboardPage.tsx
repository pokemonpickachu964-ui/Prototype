import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { brand } from '../data/site';
import { Button } from '../components/Button';
import { StatusMessage } from '../components/StatusMessage';
import { Icon } from '../components/Icon';

/**
 * Protected account page (wrapped in <ProtectedRoute>).
 * Shows the signed-in identity from the session and a summary of the
 * saved consultation requests this browser has recorded, plus next steps.
 * No invented account data: only what the session and this browser hold.
 */
export default function DashboardPage() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const welcome = (location.state as { welcome?: boolean } | null)?.welcome === true;

  const recordedCount = (() => {
    try {
      const raw = window.localStorage.getItem('northbridge.requests.v1');
      const parsed = raw ? (JSON.parse(raw) as unknown[]) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  })();

  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <section className="section">
      <div className="container">
        {welcome && (
          <div style={{ marginBottom: '1.5rem' }}>
            <StatusMessage tone="success" title={`Welcome${firstName ? `, ${firstName}` : ''}!`}>
              You are signed in. Your session stays active on this device until you sign out.
            </StatusMessage>
          </div>
        )}

        <div className="grid" style={{ gap: '2rem' }}>
          <div>
            <span className="eyebrow">Your account</span>
            <h1 style={{ fontSize: 'var(--fs-2xl)', marginTop: '0.75rem' }}>
              {firstName ? `Hello, ${firstName}` : 'Your dashboard'}
            </h1>
            <p className="muted" style={{ marginTop: '0.6rem' }}>
              Signed in as <strong style={{ color: 'var(--ink)' }}>{user?.email}</strong>
              {user?.createdAt && (
                <>
                  {' '}· member since{' '}
                  {new Date(user.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </>
              )}
            </p>
          </div>

          <div className="card-grid grid--3">
            <div className="card stat-tile">
              <h3>Consultation requests</h3>
              <p className="stat-value">{recordedCount}</p>
              <p className="muted small">
                {recordedCount === 1
                  ? 'request recorded on this device'
                  : 'requests recorded on this device'}
              </p>
              <div style={{ marginTop: '1rem' }}>
                <Button to="/contact" icon="arrowRight">
                  Book a free consultation
                </Button>
              </div>
            </div>

            <div className="card stat-tile">
              <h3>Explore study options</h3>
              <p className="stat-value">
                <Icon name="compass" size={30} />
              </p>
              <p className="muted small">
                Browse destinations and programmes, then shortlist with an adviser.
              </p>
              <div style={{ marginTop: '1rem' }}>
                <Button to="/study-options" variant="secondary" icon="arrowRight">
                  View study options
                </Button>
              </div>
            </div>

            <div className="card stat-tile">
              <h3>Need help?</h3>
              <p className="stat-value">
                <Icon name="mail" size={30} />
              </p>
              <p className="muted small">
                Email {brand.email} or call {brand.phone}. {brand.hours}.
              </p>
              <div style={{ marginTop: '1rem' }}>
                <Button to="/contact" variant="ghost" icon="arrowRight">
                  Contact us
                </Button>
              </div>
            </div>
          </div>

          <div
            className="form-card"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}
          >
            <div>
              <h3 style={{ margin: 0 }}>Session</h3>
              <p className="muted small" style={{ marginTop: '0.25rem' }}>
                You are signed in on this device. Sign out when you finish on a shared computer.
              </p>
            </div>
            <Button variant="secondary" icon="logout" onClick={() => void logout()}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
