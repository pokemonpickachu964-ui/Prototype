import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword, AuthApiError } from '../lib/authApi';
import { validatePassword, type FieldErrors } from '../lib/validation';
import { PasswordField } from '../components/PasswordField';
import { Button } from '../components/Button';
import { StatusMessage } from '../components/StatusMessage';

type Fields = 'password' | 'confirm';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [formError, setFormError] = useState('');
  const [invalidToken, setInvalidToken] = useState(!token);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const validateField = (field: Fields): string | undefined => {
    if (field === 'password') return validatePassword(password);
    if (!confirm) return 'Please confirm your password.';
    return confirm === password ? undefined : 'Passwords do not match.';
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || done) return;
    const nextErrors: FieldErrors<Fields> = {};
    (['password', 'confirm'] as Fields[]).forEach((field) => {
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
      await resetPassword(token, password);
      setDone(true);
      window.setTimeout(() => navigate('/login', { replace: true, state: { message: 'Password reset. Please sign in with your new password.' } }), 1400);
    } catch (error) {
      if (error instanceof AuthApiError) {
        if (error.code === 'INVALID_TOKEN') {
          setInvalidToken(true);
        } else if (error.fields) {
          setErrors(error.fields as FieldErrors<Fields>);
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
          <span className="eyebrow">New password</span>
          <h1 style={{ fontSize: 'var(--fs-2xl)', marginTop: '0.75rem' }}>Reset your password</h1>

          {invalidToken ? (
            <div style={{ marginTop: '1.25rem' }}>
              <StatusMessage tone="error" title="This reset link is invalid or has expired">
                Reset links expire after one hour and can be used once. Request a new one from the
                password reset page.
              </StatusMessage>
              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/forgot-password" className="btn btn--secondary">Request a new link</Link>
                <Link to="/login" className="btn btn--ghost">Back to sign in</Link>
              </div>
            </div>
          ) : done ? (
            <div style={{ marginTop: '1.25rem' }}>
              <StatusMessage tone="success" title="Password updated">
                Your password has been reset. Taking you to sign in…
              </StatusMessage>
            </div>
          ) : (
            <>
              <p className="muted small" style={{ marginTop: '0.5rem' }}>
                Choose a new password for your account. At least 8 characters, with one letter and
                one number.
              </p>
              <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={submitting} style={{ marginTop: '1.5rem' }}>
                {formError && (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <StatusMessage tone="error" title="We could not reset your password">
                      {formError}
                    </StatusMessage>
                  </div>
                )}

                <div className="stack" style={{ gap: '1.15rem' }}>
                  <PasswordField
                    label="New password"
                    name="password"
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={setPassword}
                    onBlur={blur('password')}
                    error={errors.password}
                  />
                  <PasswordField
                    label="Confirm new password"
                    name="confirm"
                    required
                    autoComplete="new-password"
                    value={confirm}
                    onChange={setConfirm}
                    onBlur={blur('confirm')}
                    error={errors.confirm}
                  />
                </div>

                <Button type="submit" size="lg" fullWidth disabled={submitting} icon="check" style={{ marginTop: '1.5rem' }}>
                  {submitting ? 'Resetting…' : 'Reset password'}
                </Button>
              </form>

              <p className="muted small" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <Link to="/login">Back to sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
