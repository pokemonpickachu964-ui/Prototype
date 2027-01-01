import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { destinations, studyInterests } from '../data/contactOptions';
import { brand } from '../data/site';
import { studyOptions } from '../data/studyOptions';
import { Icon } from '../components/Icon';
import { Button } from '../components/Button';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FormField } from '../components/FormField';
import { StatusMessage, EmptyState } from '../components/StatusMessage';
import {
  clearRecordedRequests,
  loadRecordedRequests,
  submitConsultationRequest,
  validateEmail,
  validateMinLength,
  validatePhone,
  validateRequired,
} from '../lib/validation';
import type { FieldErrors } from '../lib/validation';

interface FormState {
  name: string;
  email: string;
  phone: string;
  interest: string;
  destination: string;
  mode: string;
  date: string;
  time: string;
  message: string;
  consent: boolean;
}

type Status = 'editing' | 'submitting' | 'success' | 'error';

const initial: FormState = {
  name: '',
  email: '',
  phone: '',
  interest: '',
  destination: '',
  mode: 'On campus',
  date: '',
  time: '',
  message: '',
  consent: false,
};

const timeSlots = ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

/** Deterministic "unavailable" marker so slot availability is consistent. */
function isUnavailable(dayKey: string, slot: string): boolean {
  const n = [...(dayKey + slot)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return n % 4 === 0;
}

interface DayOption {
  key: string; // yyyy-mm-dd
  iso: string;
  weekday: string;
  dayNum: string;
  month: string;
  full: string;
}

function buildDays(count = 12): DayOption[] {
  const out: DayOption[] = [];
  const d = new Date();
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue; // closed on Sundays
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({
      key: iso,
      iso,
      weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      dayNum: String(d.getDate()),
      month: d.toLocaleDateString('en-GB', { month: 'short' }),
      full: d.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    });
  }
  return out;
}

export default function ContactPage() {
  const [params] = useSearchParams();
  const [form, setForm] = useState<FormState>(() => ({
    ...initial,
    interest: params.get('interest') ?? '',
    destination: params.get('destination') ?? '',
  }));
  const [errors, setErrors] = useState<FieldErrors<keyof FormState>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [status, setStatus] = useState<Status>('editing');
  const [reference, setReference] = useState('');
  const [requests, setRequests] = useState<Array<Record<string, unknown>>>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const days = useMemo(() => buildDays(), []);

  useEffect(() => {
    setRequests(loadRecordedRequests());
  }, [status]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    // Re-validate a field the user has already been told about.
    if (touched[key]) {
      setErrors((e) => ({ ...e, [key]: validateField(key, { ...form, [key]: value }) }));
    }
  };

  function validateField(key: keyof FormState, f: FormState): string | undefined {
    switch (key) {
      case 'name':
        return validateRequired(f.name, 'Your name');
      case 'email':
        return validateEmail(f.email);
      case 'phone':
        return validatePhone(f.phone);
      case 'interest':
        return validateRequired(f.interest, 'Study interest');
      case 'destination':
        return validateRequired(f.destination, 'Preferred destination');
      case 'date':
        return f.date ? undefined : 'Please choose a preferred date.';
      case 'time':
        return f.time ? undefined : 'Please choose a time slot.';
      case 'message':
        return f.message.trim() ? validateMinLength(f.message, 20, 'Your message') : undefined;
      case 'consent':
        return f.consent ? undefined : 'Please confirm you are happy for us to contact you.';
      default:
        return undefined;
    }
  }

  const validateAll = (f: FormState): FieldErrors<keyof FormState> => {
    const next: FieldErrors<keyof FormState> = {};
    (Object.keys(f) as Array<keyof FormState>).forEach((k) => {
      const err = validateField(k, f);
      if (err) next[k] = err;
    });
    return next;
  };

  const onBlur = (key: keyof FormState) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors((e) => ({ ...e, [key]: validateField(key, form) }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateAll(form);
    setErrors(nextErrors);
    setTouched({
      name: true,
      email: true,
      phone: true,
      interest: true,
      destination: true,
      date: true,
      time: true,
      message: true,
      consent: true,
    });

    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      // Move focus to the first invalid field for keyboard/AT users.
      const order: Array<keyof FormState> = [
        'name',
        'email',
        'phone',
        'interest',
        'destination',
        'date',
        'time',
        'message',
        'consent',
      ];
      const first = order.find((k) => nextErrors[k]);
      if (first) {
        const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
        el?.focus();
      }
      return;
    }

    setStatus('submitting');
    try {
      const res = await submitConsultationRequest({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        interest: form.interest.trim(),
        destination: form.destination,
        mode: form.mode,
        preferredDate: form.date,
        preferredTime: form.time,
        message: form.message.trim(),
        consent: form.consent,
      });
      if (!res.ok) throw new Error('Submission failed');
      setReference(res.reference);
      setStatus('success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setStatus('error');
    }
  };

  const reset = () => {
    setForm(initial);
    setErrors({});
    setTouched({});
    setReference('');
    setStatus('editing');
  };

  const selectedDay = days.find((d) => d.key === form.date);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'Contact' }]} />
          <span className="eyebrow">Book a consultation</span>
          <h1>A free 45-minute call, with a plan at the end</h1>
          <p className="lead">
            Tell us where you are and where you want to go. Choose a preferred date and time,
            and add anything that will help us prepare — your subjects, budget, deadlines or
            questions.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container contact-layout">
          {/* Form column */}
          <div>
            {status === 'success' ? (
              <div className="form-card">
                <div className="confirm-panel">
                  <span className="confirm-panel__icon" aria-hidden="true">
                    <Icon name="check" size={34} />
                  </span>
                  <h2 style={{ fontSize: 'var(--fs-2xl)' }}>Thank you — your request has been recorded</h2>
                  <p className="muted" style={{ maxWidth: '40ch', lineHeight: 1.7 }}>
                    Thank you, {form.name.split(' ')[0] || 'there'}. Your preferred date and time
                    are shown below for your reference.
                  </p>
                  <p className="confirm-panel__ref">Reference: {reference}</p>

                  <ul className="summary-list" style={{ width: '100%', maxWidth: '34rem' }}>
                    <li>
                      <dt>Name</dt>
                      <dd>{form.name}</dd>
                    </li>
                    <li>
                      <dt>Email</dt>
                      <dd>{form.email}</dd>
                    </li>
                    <li>
                      <dt>Phone</dt>
                      <dd>{form.phone}</dd>
                    </li>
                    <li>
                      <dt>Study interest</dt>
                      <dd>{form.interest}</dd>
                    </li>
                    <li>
                      <dt>Destination</dt>
                      <dd>{form.destination}</dd>
                    </li>
                    <li>
                      <dt>Preferred slot</dt>
                      <dd>
                        {selectedDay ? selectedDay.full : form.date} · {form.time} IST
                      </dd>
                    </li>
                    {form.message && (
                      <li>
                        <dt>Message</dt>
                        <dd>{form.message}</dd>
                      </li>
                    )}
                  </ul>

                  <div className="status status--info" style={{ maxWidth: '34rem', width: '100%' }}>
                    <span className="status__icon" aria-hidden="true">
                      <Icon name="info" size={18} />
                    </span>
                    <div className="status__body">
                      <p className="status__title">Keep your reference</p>
                      <div className="status__content">
                        <p>
                          Please keep reference {reference} for any follow-up about this enquiry.
                          If you need to add information, mention the reference when you contact
                          us.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="cluster" style={{ justifyContent: 'center', marginTop: '1rem' }}>
                    <Button variant="secondary" onClick={reset} icon="arrowLeft">
                      Make another request
                    </Button>
                    <Button to="/" variant="ghost">
                      Back to home
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <form ref={formRef} className="form-card" onSubmit={onSubmit} noValidate>
                  <h2 style={{ fontSize: '1.35rem' }}>Tell us about you</h2>
                  <p className="muted small" style={{ marginTop: '0.4rem' }}>
                    Fields marked <span className="form-label__required">*</span> are required.
                  </p>

                  {status === 'error' && Object.keys(errors).length > 0 && (
                    <div style={{ marginTop: '1.25rem' }}>
                      <StatusMessage tone="error" title="Please check the highlighted fields">
                        Some information is missing or looks incorrect. Scroll up to review each
                        field — the message under it explains what is needed.
                      </StatusMessage>
                    </div>
                  )}
                  {status === 'error' && Object.keys(errors).length === 0 && (
                    <div style={{ marginTop: '1.25rem' }}>
                      <StatusMessage tone="error" title="We could not record your request">
                        Please try again in a moment. If the problem continues, contact us by
                        phone or email instead.
                      </StatusMessage>
                    </div>
                  )}

                  <div className="form-grid" style={{ marginTop: '1.5rem' }}>
                    <FormField
                      label="Full name"
                      required
                      error={errors.name}
                      htmlFor="name"
                    >
                      {({ id, describedBy }) => (
                        <input
                          id={id}
                          data-field="name"
                          className="form-input"
                          type="text"
                          autoComplete="name"
                          placeholder="e.g. Gourav Bind."
                          value={form.name}
                          onChange={(e) => set('name', e.target.value)}
                          onBlur={() => onBlur('name')}
                          aria-invalid={!!errors.name}
                          aria-describedby={describedBy}
                        />
                      )}
                    </FormField>

                    <FormField label="Email address" required error={errors.email} htmlFor="email">
                      {({ id, describedBy }) => (
                        <input
                          id={id}
                          data-field="email"
                          className="form-input"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => set('email', e.target.value)}
                          onBlur={() => onBlur('email')}
                          aria-invalid={!!errors.email}
                          aria-describedby={describedBy}
                        />
                      )}
                    </FormField>

                    <FormField
                      label="Phone number"
                      required
                      error={errors.phone}
                      hint="Include your country code if you are outside India."
                      htmlFor="phone"
                    >
                      {({ id, describedBy }) => (
                        <input
                          id={id}
                          data-field="phone"
                          className="form-input"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="+91 98XXX XXXXX"
                          value={form.phone}
                          onChange={(e) => set('phone', e.target.value)}
                          onBlur={() => onBlur('phone')}
                          aria-invalid={!!errors.phone}
                          aria-describedby={describedBy}
                        />
                      )}
                    </FormField>

                    <FormField
                      label="Study interest"
                      required
                      error={errors.interest}
                      hint="A course, a subject, or a stage — a few words is fine."
                      htmlFor="interest"
                    >
                      {({ id, describedBy }) => (
                        <>
                          <input
                            id={id}
                            data-field="interest"
                            className="form-input"
                            type="text"
                            list="interest-options"
                            placeholder="e.g. Data science at master level"
                            value={form.interest}
                            onChange={(e) => set('interest', e.target.value)}
                            onBlur={() => onBlur('interest')}
                            aria-invalid={!!errors.interest}
                            aria-describedby={describedBy}
                          />
                          <datalist id="interest-options">
                            {studyInterests.map((s) => (
                              <option key={s} value={s} />
                            ))}
                          </datalist>
                        </>
                      )}
                    </FormField>

                    <FormField
                      label="Preferred destination"
                      required
                      error={errors.destination}
                      htmlFor="destination"
                    >
                      {({ id, describedBy }) => (
                        <div className="select-wrap">
                          <select
                            id={id}
                            data-field="destination"
                            className="form-select"
                            value={form.destination}
                            onChange={(e) => set('destination', e.target.value)}
                            onBlur={() => onBlur('destination')}
                            aria-invalid={!!errors.destination}
                            aria-describedby={describedBy}
                          >
                            <option value="">Choose a destination</option>
                            {destinations.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                          <Icon name="chevronDown" size={18} />
                        </div>
                      )}
                    </FormField>

                    <FormField label="Study mode" error={errors.mode} htmlFor="mode-group">
                      {({ id }) => (
                        <div
                          className="radio-row"
                          role="group"
                          aria-labelledby={id}
                          style={{ paddingTop: '0.3rem' }}
                        >
                          <span id={id} className="sr-only">
                            Study mode
                          </span>
                          {['On campus', 'Online', 'Hybrid', 'Not sure yet'].map((m) => (
                            <label key={m} className="radio-pill">
                              <input
                                type="radio"
                                name="mode"
                                value={m}
                                checked={form.mode === m}
                                onChange={() => set('mode', m)}
                              />
                              {m}
                            </label>
                          ))}
                        </div>
                      )}
                    </FormField>

                    <FormField
                      label="Preferred date"
                      required
                      error={errors.date}
                      hint="The next 12 open days. Sundays are closed."
                      className="form-field--full"
                    >
                      {({ id, describedBy }) => (
                        <div
                          id={id}
                          data-field="date"
                          role="group"
                          aria-labelledby="date-label"
                          aria-describedby={describedBy}
                          aria-invalid={!!errors.date}
                        >
                          <span id="date-label" className="sr-only">
                            Preferred date
                          </span>
                          <div className="slot-grid">
                            {days.map((d) => (
                              <button
                                key={d.key}
                                type="button"
                                className="slot"
                                aria-pressed={form.date === d.key}
                                onClick={() => {
                                  set('date', d.key);
                                  if (form.time) set('time', '');
                                }}
                              >
                                <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 500, opacity: 0.8 }}>
                                  {d.weekday}
                                </span>
                                <span style={{ display: 'block', fontSize: '1.05rem' }}>{d.dayNum}</span>
                                <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 500, opacity: 0.8 }}>
                                  {d.month}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </FormField>

                    <FormField
                      label="Preferred time"
                      required
                      error={errors.time}
                      hint={
                        form.date
                          ? `Times are IST for ${selectedDay?.full ?? form.date}. Struck-through slots are already taken.`
                          : 'Choose a date first to see available times.'
                      }
                      className="form-field--full"
                    >
                      {({ id, describedBy }) => (
                        <div
                          id={id}
                          data-field="time"
                          role="group"
                          aria-labelledby="time-label"
                          aria-describedby={describedBy}
                          aria-invalid={!!errors.time}
                        >
                          <span id="time-label" className="sr-only">
                            Preferred time
                          </span>
                          <div className="slot-grid">
                            {timeSlots.map((t) => {
                              const disabled = !form.date || isUnavailable(form.date, t);
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  className="slot"
                                  disabled={disabled}
                                  aria-pressed={form.time === t}
                                  onClick={() => set('time', t)}
                                >
                                  {t}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </FormField>

                    <FormField
                      label="Anything we should know?"
                      error={errors.message}
                      hint="Optional. If you write something, 20+ characters helps us prepare."
                      className="form-field--full"
                    >
                      {({ id, describedBy }) => (
                        <textarea
                          id={id}
                          data-field="message"
                          className="form-textarea"
                          placeholder="Current studies, marks, budget, deadlines, or questions you want answered…"
                          value={form.message}
                          onChange={(e) => set('message', e.target.value)}
                          onBlur={() => onBlur('message')}
                          aria-invalid={!!errors.message}
                          aria-describedby={describedBy}
                        />
                      )}
                    </FormField>

                    <div className="form-field form-field--full">
                      <label className={`checkbox ${errors.consent ? 'checkbox--error' : ''}`}>
                        <input
                          type="checkbox"
                          data-field="consent"
                          checked={form.consent}
                          onChange={(e) => set('consent', e.target.checked)}
                          onBlur={() => onBlur('consent')}
                          aria-invalid={!!errors.consent}
                          aria-describedby={errors.consent ? 'consent-error' : undefined}
                        />
                        <span>
                          I agree to Northbridge processing these details to arrange a
                          consultation, as described in the{' '}
                          <Link to="/privacy">privacy policy</Link>.{' '}
                          <span className="form-label__required" aria-hidden="true">*</span>
                        </span>
                      </label>
                      {errors.consent && (
                        <p id="consent-error" className="form-error" role="alert">
                          <Icon name="alert" size={15} /> {errors.consent}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="cluster" style={{ marginTop: '1.75rem' }}>
                    <Button
                      type="submit"
                      size="lg"
                      icon="calendarCheck"
                      disabled={status === 'submitting'}
                    >
                      {status === 'submitting' ? 'Recording…' : 'Record my request'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={reset}
                      disabled={status === 'submitting'}
                    >
                      Clear the form
                    </Button>
                  </div>

                  {status === 'submitting' && (
                    <div style={{ marginTop: '1.25rem' }}>
                      <StatusMessage tone="loading" title="Recording your request…">
                        Please wait a moment.
                      </StatusMessage>
                    </div>
                  )}

                  <p className="muted small" style={{ marginTop: '1.25rem' }}>
                    By submitting, you agree to our{' '}
                    <Link to="/privacy">privacy policy</Link>. Please do not include sensitive
                    documents or payment details in the message field.
                  </p>
                </form>
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside className="contact-aside" aria-label="Contact details">
            <div className="form-card stack" style={{ gap: '1.25rem' }}>
              <div>
                <span className="eyebrow">Other ways to reach us</span>
                <h2 style={{ fontSize: '1.2rem', marginTop: '0.75rem' }}>Talk to a person</h2>
              </div>
              <ul className="value-list">
                <li>
                  <Icon name="mail" size={20} />
                  <span>
                    <strong>Email</strong>
                    <span>
                      <a href={`mailto:${brand.email}`}>{brand.email}</a>
                    </span>
                  </span>
                </li>
                <li>
                  <Icon name="phone" size={20} />
                  <span>
                    <strong>Phone</strong>
                    <span>
                      <a href={`tel:${brand.phoneHref}`}>{brand.phone}</a>
                    </span>
                  </span>
                </li>
                <li>
                  <Icon name="clock" size={20} />
                  <span>
                    <strong>Hours</strong>
                    <span>{brand.hours}</span>
                  </span>
                </li>
                <li>
                  <Icon name="mapPin" size={20} />
                  <span>
                    <strong>Office</strong>
                    <span>{brand.address}</span>
                  </span>
                </li>
              </ul>
              <div className="callout">
                <strong>Urgent deadline?</strong> Mention it in your message so it is included
                with your request.
              </div>
            </div>

            <div className="form-card">
              <h2 style={{ fontSize: '1.05rem' }}>Your recorded requests</h2>
              <p className="muted small" style={{ marginTop: '0.4rem' }}>
                Requests you record here will appear below.
              </p>
              {requests.length === 0 ? (
                <div style={{ marginTop: '1rem' }}>
                  <EmptyState title="No requests recorded yet">
                    Submit the form and your request will appear here.
                  </EmptyState>
                </div>
              ) : (
                <>
                  <ul className="summary-list" style={{ marginTop: '1rem', maxHeight: '18rem', overflowY: 'auto' }}>
                    {requests
                      .slice()
                      .reverse()
                      .map((r, i) => (
                        <li key={i}>
                          <dt>{String(r.name)}</dt>
                          <dd>
                            {String(r.destination)} · {String(r.preferredDate)} {String(r.preferredTime)}
                          </dd>
                        </li>
                      ))}
                  </ul>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="trash"
                    style={{ marginTop: '1rem' }}
                    onClick={() => {
                      clearRecordedRequests();
                      setRequests([]);
                    }}
                  >
                    Clear recorded requests
                  </Button>
                </>
              )}
            </div>

            <div className="form-card">
              <h2 style={{ fontSize: '1.05rem' }}>Popular courses</h2>
              <p className="muted small" style={{ marginTop: '0.4rem' }}>
                Tap one to pre-fill the study-interest field.
              </p>
              <div className="card__badge-row" style={{ marginTop: '1rem' }}>
                {Array.from(new Set(studyOptions.map((o) => o.course)))
                  .slice(0, 6)
                  .map((c) => (
                    <button
                      key={c}
                      type="button"
                      className="chip"
                      style={{ cursor: 'pointer' }}
                      onClick={() => set('interest', c)}
                    >
                      {c}
                    </button>
                  ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
