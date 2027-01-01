import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword, AuthApiError } from '../lib/authApi';
import { validateEmail, type FieldErrors } from '../lib/validation';
import { FormField } from '../components/FormField';
import { Button } from '../components/Button';
import { StatusMessage } from '../components/StatusMessage';

type Fields = 'email';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [formError, setFormError] = useState('');
  const [sentMessage, setSentMessage] = useState('');
  const [mailNotConfigured, setMailNotConfigured] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const emailErr = validateEmail(email);
    setErrors(emailErr ? { email: emailErr } : {});
    setFormError('');
    setMailNotConfigured(false);
    if (emailErr) {
      formRef.current?.querySelector<HTMLElement>('[data-field="email"]')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const message = await forgotPassword(email.trim());
      setSentMessage(message);
    } catch (error) {
      if (error instanceof AuthApiError && error.code === 'MAIL_NOT_CONFIGURED') {
        setMailNotConfigured(true);
      } else if (error instanceof AuthApiError && error.code === 'NETWORK') {
        setFormError('We could not reach the server. Please check your connection and try again.');
      } else if (error instanceof AuthApiError) {
        setFormError(error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container auth-shell">
        <div className="form-card auth-card">
          <span className="eyebrow">Password reset</span>
          <h1 style={{ fontSize: 'var(--fs-2xl)', marginTop: '0.75rem' }}>Forgot your password?</h1>
          <p className="muted small" style={{ marginTop: '0.5rem' }}>
            Enter the email on your account and we will send a secure reset link.
          </p>

          {sentMessage && (
            <div style={{ marginTop: '1.25rem' }}>
              <StatusMessage tone="success" title="Check your inbox">
                {sentMessage} The link expires in one hour.
              </StatusMessage>
            </div>
          )}

          {mailNotConfigured && (
            <div style={{ marginTop: '1.25rem' }}>
              <StatusMessage tone="error" title="Password reset email is not available yet">
                Our mail service is still being configured, so reset emails cannot be sent right
                now. Please contact us at hello@northbridgeeducation.com and we will help you
                regain access.
              </StatusMessage>
            </div>
          )}

          <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={submitting} style={{ marginTop: '1.5rem' }}>
            {formError && (
              <div style={{ marginBottom: '1.25rem' }}>
                <StatusMessage tone="error" title="Please try again">
                  {formError}
                </StatusMessage>
              </div>
            )}

            <FormField label="Email address" required error={errors.email} htmlFor="forgot-email">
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
                  onBlur={() => setErrors({ email: validateEmail(email) })}
                  disabled={submitting}
                  aria-invalid={!!errors.email}
                  aria-describedby={describedBy}
                />
              )}
            </FormField>

            <Button type="submit" size="lg" fullWidth disabled={submitting} icon="mail" style={{ marginTop: '1.5rem' }}>
              {submitting ? 'Sending…' : 'Send reset link'}
            </Button>
          </form>

          <p className="muted small" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            Remembered it? <Link to="/login">Back to sign in</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
