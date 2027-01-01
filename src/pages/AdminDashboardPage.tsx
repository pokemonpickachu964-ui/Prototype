import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchAdminStats, fetchAdminUsers, AuthApiError, type AdminStats, type AdminUserRow } from '../lib/authApi';
import { Button } from '../components/Button';
import { StatusMessage, Spinner } from '../components/StatusMessage';
import { Icon } from '../components/Icon';

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Admin-only dashboard (wrapped in <AdminRoute>; the API re-checks the
 * role server-side). Shows account/session totals and a safe user list —
 * never password hashes or session tokens.
 */
export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, u] = await Promise.all([fetchAdminStats(), fetchAdminUsers()]);
      setStats(s);
      setUsers(u);
    } catch (err) {
      setError(
        err instanceof AuthApiError && err.code === 'NETWORK'
          ? 'We could not reach the server. Check your connection and try again.'
          : err instanceof AuthApiError
            ? err.message
            : 'Something went wrong while loading the dashboard.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="section">
      <div className="container">
        <div className="grid" style={{ gap: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <span className="eyebrow">
                <Icon name="shield" size={14} /> Administration
              </span>
              <h1 style={{ fontSize: 'var(--fs-2xl)', marginTop: '0.75rem' }}>Admin dashboard</h1>
              <p className="muted" style={{ marginTop: '0.6rem' }}>
                Signed in as <strong style={{ color: 'var(--ink)' }}>{user?.email}</strong> (admin)
              </p>
            </div>
            <Button variant="secondary" icon="arrowRight" onClick={() => void load()} disabled={loading}>
              {loading ? 'Refreshing…' : 'Refresh'}
            </Button>
          </div>

          {error && (
            <StatusMessage tone="error" title="Could not load admin data">
              {error}
            </StatusMessage>
          )}

          {loading && !stats ? (
            <div className="empty-state">
              <Spinner label="Loading admin statistics" />
              <h3>Loading statistics…</h3>
            </div>
          ) : stats ? (
            <>
              <div className="card-grid grid--3">
                <div className="card stat-tile">
                  <h3>Registered users</h3>
                  <p className="stat-value">{stats.totalUsers}</p>
                  <p className="muted small">total accounts in the system</p>
                </div>
                <div className="card stat-tile">
                  <h3>Active now</h3>
                  <p className="stat-value">{stats.activeUsers}</p>
                  <p className="muted small">users with a live sign-in session</p>
                </div>
                <div className="card stat-tile">
                  <h3>New sign-ups (7 days)</h3>
                  <p className="stat-value">{stats.signupsLast7Days}</p>
                  <p className="muted small">accounts created this week</p>
                </div>
                <div className="card stat-tile">
                  <h3>Active sessions</h3>
                  <p className="stat-value">{stats.activeSessions}</p>
                  <p className="muted small">live sign-ins across all devices</p>
                </div>
                <div className="card stat-tile">
                  <h3>Admin accounts</h3>
                  <p className="stat-value">{stats.admins}</p>
                  <p className="muted small">users with administrator access</p>
                </div>
              </div>

              <div className="form-card admin-users-card">
                <h2 style={{ fontSize: 'var(--fs-lg)' }}>Users</h2>
                <p className="muted small" style={{ marginTop: '0.4rem' }}>
                  Passwords and session tokens are never shown here. “Active now” means the
                  user currently has a valid sign-in session.
                </p>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th scope="col">Name</th>
                        <th scope="col">Email</th>
                        <th scope="col">Role</th>
                        <th scope="col">Joined</th>
                        <th scope="col">Last sign-in</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td>
                            <span className={`admin-badge ${u.role === 'admin' ? 'admin-badge--admin' : ''}`}>
                              {u.role === 'admin' ? 'Admin' : 'User'}
                            </span>
                          </td>
                          <td>{fmtDate(u.createdAt)}</td>
                          <td>{fmtDate(u.lastLoginAt)}</td>
                          <td>
                            {u.isActive ? (
                              <span className="admin-badge admin-badge--active">Active now</span>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {users.length === 0 && (
                        <tr>
                          <td colSpan={6} className="muted">
                            No users yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
