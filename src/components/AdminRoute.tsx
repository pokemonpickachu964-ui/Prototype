import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './StatusMessage';

/**
 * Guards admin pages: signed-out visitors go to the admin sign-in,
 * signed-in non-admins go to their regular dashboard, admins pass.
 * (The API independently enforces the same rule server-side.)
 */
export function AdminRoute({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();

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
    return <Navigate to="/admin/login?next=/admin" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
