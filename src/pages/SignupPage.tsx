import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthApiError } from '../lib/authApi';
import {
  validateEmail,
  validatePassword,
  validateRequired,
  type FieldErrors,
} from '../lib/validation';
import { FormField } from '../components/FormField';
import { PasswordField } from '../components/PasswordField';
import { Button } from '../components/Button';
import { StatusMessage } from '../components/StatusMessage';
import { Icon } from '../components/Icon';

type Fields = 'name' | 'email' | 'password' | 'confirm';

export default function SignupPage() {
  const { status, register } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = params.get('next') || '/dashboard';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  if (status === 'authed') {
    return <Navigate to={next} replace />;
  }

  const validateField = (field: Fields): string | undefined => {
    switch (field) {
      case 'name': {
        const err = validateRequired(name, 'Your name');
        if (err) return err;
        return name.trim().length < 2 ? 'Please enter your name (at least 2 characters).' : undefined;
      }
      case 'email':
        return validateEmail(email);
      case 'password':
        return validatePassword(password);
      case 'confirm':
        if (!confirm) return 'Please confirm your password.';
        return confirm === password ? undefined : 'Passwords do not match.';
      default:
        return undefined;
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const nextErrors: FieldErrors<Fields> = {};
    (['name', 'email', 'password', 'confirm'] as Fields[]).forEach((field) => {
      const err = validateField(field);
      if (err) nextErrors[field] = err;
    });
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) {
      const first = (Object.keys(nextErrors) as Fields[])[0];
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate(next, { replace: true, state: { welcome: true } });
    } catch (error) {
      if (error instanceof AuthApiError) {
        if (error.fields) {
          setErrors(error.fields as FieldErrors<Fields>);
          const first = (Object.keys(error.fields) as Fields[])[0];
          if (first) formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
        } else {
          setFormError(
            error.code === 'NETWORK'
              ? 'We could not reach the server. Please check your connection and try again.'
              : error.message,
          );
        }
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const blur = (field: Fields) => () =>
    setErrors((err) => ({ ...err, [field]: validateField(field) }));

  return (
    <section className="section">
      <div className="container auth-shell">
        <div className="form-card auth-card">
          <span className="eyebrow">Create your account</span>
          <h1 style={{ fontSize: 'var(--fs-2xl)', marginTop: '0.75rem' }}>Sign up</h1>
          <p className="muted small" style={{ marginTop: '0.5rem' }}>
            One account for your dashboard, shortlists and consultation requests. Free to create —
            no obligation to continue.
          </p>

          <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={submitting} style={{ marginTop: '1.5rem' }}>
            {formError && (
              <div style={{ marginBottom: '1.25rem' }}>
                <StatusMessage tone="error" title="We could not create your account">
                  {formError}
                </StatusMessage>
              </div>
            )}

            <div className="stack" style={{ gap: '1.15rem' }}>
              <FormField label="Full name" required error={errors.name} htmlFor="signup-name">
                {({ id, describedBy }) => (
                  <input
                    id={id}
                    name="name"
                    data-field="name"
                    className="form-input"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Priya Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={blur('name')}
                    disabled={submitting}
                    aria-invalid={!!errors.name}
                    aria-describedby={describedBy}
                  />
                )}
              </FormField>

              <FormField label="Email address" required error={errors.email} htmlFor="signup-email">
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
                    onBlur={blur('email')}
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
                autoComplete="new-password"
                hint="At least 8 characters, with one letter and one number."
                value={password}
                onChange={setPassword}
                onBlur={blur('password')}
                error={errors.password}
              />

              <PasswordField
                label="Confirm password"
                name="confirm"
                required
                autoComplete="new-password"
                value={confirm}
                onChange={setConfirm}
                onBlur={blur('confirm')}
                error={errors.confirm}
              />
            </div>

            <Button type="submit" size="lg" fullWidth disabled={submitting} icon="arrowRight" style={{ marginTop: '1.5rem' }}>
              {submitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>

          <p className="muted small" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            Already have an account?{' '}
            <Link to={`/login${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}>Sign in</Link>
          </p>
          <p className="muted small" style={{ marginTop: '0.75rem', textAlign: 'center' }}>
            <Icon name="shield" size={14} /> By creating an account you agree to our{' '}
            <Link to="/privacy">privacy policy</Link> and <Link to="/terms">terms of use</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
