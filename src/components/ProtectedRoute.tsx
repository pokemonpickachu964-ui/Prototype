import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './StatusMessage';

/**
 * Guards a route behind authentication. While the session check is in
 * flight a loading state is shown; signed-out visitors are sent to the
 * login page with a return path. An expired previous session is flagged
 * so the login page can explain what happened.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status, sessionExpired } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <Spinner label="Checking your session" />
            <h3>Checking your session…</h3>
          </div>
        </div>
      </section>
    );
  }

  if (status === 'guest') {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    const reason = sessionExpired ? '&reason=expired' : '';
    return <Navigate to={`/login?next=${next}${reason}`} replace />;
  }

  return <>{children}</>;
}
