import { randomBytes, scrypt, createHash, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Hash a password with scrypt and a random salt. Format: salt:derivedKey (hex). */
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = await scryptAsync(password, salt, SCRYPT.keylen, {
    N: SCRYPT.N,
    r: SCRYPT.r,
    p: SCRYPT.p,
  });
  return `${salt}:${Buffer.from(derived).toString('hex')}`;
}

/** Constant-time verification against a stored `salt:hash` string. */
export async function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored.includes(':')) return false;
  const [salt, hashHex] = stored.split(':');
  const derived = await scryptAsync(password, salt, SCRYPT.keylen, {
    N: SCRYPT.N,
    r: SCRYPT.r,
    p: SCRYPT.p,
  });
  const expected = Buffer.from(hashHex, 'hex');
  const actual = Buffer.from(derived);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

export function newToken(bytes = 32) {
  return randomBytes(bytes).toString('hex');
}

/** Shared server-side validation. Returns { field: message } (empty = valid). */
export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return undefined;
}

export function validateEmailField(email) {
  if (typeof email !== 'string' || !email.trim()) return 'Please enter your email address.';
  if (!EMAIL_RE.test(email.trim())) return 'That email address does not look right — check for a typo.';
  return undefined;
}

export function validateNameField(name) {
  if (typeof name !== 'string' || name.trim().length < 2) {
    return 'Please enter your name (at least 2 characters).';
  }
  return undefined;
}
