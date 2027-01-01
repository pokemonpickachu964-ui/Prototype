import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthApiError } from '../lib/authApi';
import { validateEmail, validateRequired, type FieldErrors } from '../lib/validation';
import { FormField } from '../components/FormField';
import { PasswordField } from '../components/PasswordField';
import { Button } from '../components/Button';
import { StatusMessage } from '../components/StatusMessage';
import { Icon } from '../components/Icon';

type Fields = 'email' | 'password';

export default function LoginPage() {
  const { status, login } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const next = params.get('next') || '/dashboard';
  const expired = params.get('reason') === 'expired';
  const stateMessage = (location.state as { message?: string } | null)?.message;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  if (status === 'authed') {
    return <Navigate to={next} replace />;
  }

  const validateAll = () => {
    const nextErrors: FieldErrors<Fields> = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    const pwErr = validateRequired(password, 'Your password');
    if (pwErr) nextErrors.password = pwErr;
    return nextErrors;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const nextErrors = validateAll();
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) {
      const first = (Object.keys(nextErrors) as Fields[])[0];
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(next, { replace: true, state: { welcome: true } });
    } catch (error) {
      if (error instanceof AuthApiError) {
        if (error.fields) setErrors(error.fields as FieldErrors<Fields>);
        else setFormError(error.message);
        if (error.code === 'NETWORK') {
          setFormError('We could not reach the server. Please check your connection and try again.');
        }
      } else {
        setFormError('Something went wrong. Please try again.');
      }
      const first = error instanceof AuthApiError && error.fields
        ? (Object.keys(error.fields) as Fields[])[0]
        : undefined;
      if (first) {
        formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container auth-shell">
        <div className="form-card auth-card">
          <span className="eyebrow">Welcome back</span>
          <h1 style={{ fontSize: 'var(--fs-2xl)', marginTop: '0.75rem' }}>Sign in</h1>
          <p className="muted small" style={{ marginTop: '0.5rem' }}>
            Access your dashboard and pick up your shortlist, deadlines and requests in one place.
          </p>

          {expired && (
            <div style={{ marginTop: '1.25rem' }}>
              <StatusMessage tone="info" title="Your session has expired">
                For your security, sessions sign out after a period of inactivity. Please sign in again.
              </StatusMessage>
            </div>
          )}
          {stateMessage && !expired && (
            <div style={{ marginTop: '1.25rem' }}>
              <StatusMessage tone="success" title={stateMessage} />
            </div>
          )}

          <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={submitting} style={{ marginTop: '1.5rem' }}>
            {formError && (
              <div style={{ marginBottom: '1.25rem' }}>
                <StatusMessage tone="error" title="Sign-in failed">
                  {formError}
                </StatusMessage>
              </div>
            )}

            <div className="stack" style={{ gap: '1.15rem' }}>
              <FormField label="Email address" required error={errors.email} htmlFor="login-email">
                {({ id, describedBy }) => (
                  <input
                    id={id}
                    name="email"
                    data-field="email"
                    className="form-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setErrors((err) => ({ ...err, email: validateEmail(email) }))}
                    disabled={submitting}
                    aria-invalid={!!errors.email}
                    aria-describedby={describedBy}
                  />
                )}
              </FormField>

              <PasswordField
                label="Password"
                name="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
                onBlur={() =>
                  setErrors((err) => ({ ...err, password: validateRequired(password, 'Your password') }))
                }
                error={errors.password}
              />
            </div>

            <div style={{ textAlign: 'right', marginTop: '0.6rem' }}>
              <Link to="/forgot-password" className="small">
                Forgot your password?
              </Link>
            </div>

            <Button type="submit" size="lg" fullWidth disabled={submitting} icon="check" style={{ marginTop: '1.25rem' }}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="muted small" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            New to Northbridge?{' '}
            <Link to={`/signup${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}>
              Create an account
            </Link>
          </p>
          <p className="muted small" style={{ marginTop: '0.75rem', textAlign: 'center' }}>
            <Icon name="shield" size={14} /> Passwords are hashed on the server and never stored
            as plain text.
          </p>
        </div>
      </div>
    </section>
  );
}
