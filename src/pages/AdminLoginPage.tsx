import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthApiError } from '../lib/authApi';
import { validateEmail, validateRequired, type FieldErrors } from '../lib/validation';
import { FormField } from '../components/FormField';
import { PasswordField } from '../components/PasswordField';
import { Button } from '../components/Button';
import { StatusMessage } from '../components/StatusMessage';
import { Icon } from '../components/Icon';

type Fields = 'email' | 'password';

/**
 * Administrator sign-in. Uses the same session auth as regular users;
 * accounts without the admin role are signed straight back out.
 */
export default function AdminLoginPage() {
  const { status, user, login, logout } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = params.get('next') || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  if (status === 'authed' && user?.role === 'admin') {
    return <Navigate to={next} replace />;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const nextErrors: FieldErrors<Fields> = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    const pwErr = validateRequired(password, 'Your password');
    if (pwErr) nextErrors.password = pwErr;
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) {
      const first = (Object.keys(nextErrors) as Fields[])[0];
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const signedIn = await login(email.trim(), password);
      if (signedIn.role !== 'admin') {
        await logout();
        setFormError('This account does not have administrator access. Use the regular sign-in instead.');
        return;
      }
      navigate(next, { replace: true });
    } catch (error) {
      setFormError(
        error instanceof AuthApiError && error.code === 'NETWORK'
          ? 'We could not reach the server. Please check your connection and try again.'
          : error instanceof AuthApiError
            ? error.message
            : 'Something went wrong. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container auth-shell">
        <div className="form-card auth-card">
          <span className="eyebrow">
            <Icon name="shield" size={14} /> Restricted area
          </span>
          <h1 style={{ fontSize: 'var(--fs-2xl)', marginTop: '0.75rem' }}>Admin sign in</h1>
          <p className="muted small" style={{ marginTop: '0.5rem' }}>
            For Northbridge administrators only. Admin accounts are created by the server
            operator — see the README “Admin account” section.
          </p>

          <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={submitting} style={{ marginTop: '1.5rem' }}>
            {formError && (
              <div style={{ marginBottom: '1.25rem' }}>
                <StatusMessage tone="error" title="Admin sign-in failed">
                  {formError}
                </StatusMessage>
              </div>
            )}

            <div className="stack" style={{ gap: '1.15rem' }}>
              <FormField label="Email address" required error={errors.email} htmlFor="admin-email">
                {({ id, describedBy }) => (
                  <input
                    id={id}
                    name="email"
                    data-field="email"
                    className="form-input"
                    type="email"
                    inputMode="email"
                    autoComplete="username"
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

            <Button type="submit" size="lg" fullWidth disabled={submitting} icon="check" style={{ marginTop: '1.25rem' }}>
              {submitting ? 'Signing in…' : 'Sign in as admin'}
            </Button>
          </form>

          <p className="muted small" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            Not an administrator? <Link to="/login">Use the regular sign-in</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
