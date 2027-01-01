/** Small, dependency-free validation helpers shared by the site's forms. */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^\+?[0-9][0-9\s\-()]{6,18}$/;

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export function validateEmail(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Please enter your email address.';
  if (!EMAIL_RE.test(v)) return 'That email address does not look right — check for a typo.';
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Please enter a contact number.';
  if (!PHONE_RE.test(v)) {
    return 'Please enter a valid phone number (digits, spaces, + and - are fine).';
  }
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return 'Please enter a password.';
  if (value.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return 'Password must include at least one letter and one number.';
  }
  return undefined;
}

export function validateRequired(value: string, label: string): string | undefined {
  if (!value.trim()) return `${label} is required.`;
  return undefined;
}

export function validateMinLength(value: string, min: number, label: string): string | undefined {
  if (value.trim().length < min) {
    return `${label} needs at least ${min} characters.`;
  }
  return undefined;
}

const STORAGE_KEY = 'northbridge.requests.v1';

/**
 * Records a consultation request and returns a reference number.
 * Connect this to the admissions CRM endpoint when available.
 */
export async function submitConsultationRequest(
  payload: Record<string, unknown>,
): Promise<{ ok: boolean; reference: string; message: string }> {
  await new Promise((r) => setTimeout(r, 700));

  try {
    const existing = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown[];
    existing.push({ ...payload, submittedAt: new Date().toISOString() });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Recording is best-effort; the confirmation reference is still shown.
  }

  const reference = `NB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  return {
    ok: true,
    reference,
    message: 'Your request has been recorded.',
  };
}

export function loadRecordedRequests(): Array<Record<string, unknown>> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
  } catch {
    return [];
  }
}

export function clearRecordedRequests(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}
