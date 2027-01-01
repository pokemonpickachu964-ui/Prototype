/**
 * Northbridge Education — authentication API server.
 *
 * A dependency-light Node HTTP server (built-in modules only) providing:
 *   POST /api/auth/register        create account + session cookie
 *   POST /api/auth/login           verify credentials + session cookie
 *   POST /api/auth/logout          destroy session
 *   GET  /api/auth/me              current user (401 when signed out)
 *   POST /api/auth/forgot-password email a reset link (requires SMTP config)
 *   POST /api/auth/reset-password  set a new password with a reset token
 *
 * Passwords are hashed with scrypt; session and reset tokens are stored
 * only as SHA-256 hashes. No secrets live in frontend code.
 *
 * Run: npm run server   (reads project-root .env if present; see .env.example)
 */
import { createServer } from 'node:http';
import { randomUUID, randomBytes, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  hashPassword,
  verifyPassword,
  validateEmailField,
  validateNameField,
  validatePassword,
  sha256,
  newToken,
} from './security.mjs';

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;
const COOKIE_NAME = 'nb_session';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

function defaultStorePath() {
  if (process.env.DATA_DIR) return join(process.env.DATA_DIR, 'auth-store.json');
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, 'data', 'auth-store.json');
}

function loadStore(storePath) {
  try {
    if (existsSync(storePath)) {
      const parsed = JSON.parse(readFileSync(storePath, 'utf8'));
      return {
        users: parsed.users ?? [],
        sessions: parsed.sessions ?? {},
        resetTokens: parsed.resetTokens ?? {},
      };
    }
  } catch {
    // Corrupt/unreadable store: start fresh rather than crash.
  }
  return { users: [], sessions: {}, resetTokens: {} };
}

function saveStore(storePath, store) {
  mkdirSync(dirname(storePath), { recursive: true });
  const tmp = `${storePath}.tmp`;
  writeFileSync(tmp, JSON.stringify(store, null, 2), { mode: 0o600 });
  renameSync(tmp, storePath);
}

/**
 * Loads variables from the project-root `.env` file (if present) via Node's
 * built-in loader — no extra dependency. Variables already set in the real
 * environment win. A missing file is fine; a malformed one logs a generic
 * warning (never file contents) and startup continues.
 */
export function loadProjectEnv(envPath) {
  const path = envPath ?? join(dirname(fileURLToPath(import.meta.url)), '..', '.env');
  if (!existsSync(path)) return false;
  try {
    process.loadEnvFile(path);
    return true;
  } catch {
    console.warn(
      `Warning: could not parse ${path}. Continuing without it — check the file for syntax errors.`,
    );
    return false;
  }
}

/**
 * Validates SMTP_* env vars. Returns { enabled: true, ...config } or
 * { enabled: false, problems?: string[] }. Problem strings name variables
 * only — never values — so they are safe to log.
 */
export function resolveSmtpConfig(env = process.env) {
  const get = (key) => (env[key] ?? '').trim();
  const host = get('SMTP_HOST');
  if (!host) return { enabled: false };

  const problems = [];
  const portRaw = get('SMTP_PORT');
  const port = portRaw === '' ? 587 : Number(portRaw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    problems.push('SMTP_PORT must be a whole number between 1 and 65535');
  }
  const secureRaw = get('SMTP_SECURE').toLowerCase();
  if (secureRaw !== '' && secureRaw !== 'true' && secureRaw !== 'false') {
    problems.push("SMTP_SECURE must be 'true' or 'false'");
  }
  const user = get('SMTP_USER');
  const pass = get('SMTP_PASS');
  if (user && !pass) problems.push('SMTP_PASS is not set (SMTP_USER is)');
  if (!user && pass) problems.push('SMTP_USER is not set (SMTP_PASS is)');
  if (problems.length > 0) return { enabled: false, problems };

  const from = get('SMTP_FROM');
  return {
    enabled: true,
    host,
    port,
    secure: secureRaw === 'true',
    user: user || undefined,
    pass: pass || undefined,
    from: from || 'Northbridge Education <no-reply@example.com>',
    fromIsDefault: from === '',
  };
}

/** Builds the default mailer from SMTP env vars, or null when not configured/invalid. */
async function createSmtpMailer() {
  const smtp = resolveSmtpConfig();
  if (!smtp.enabled) return null;
  const nodemailer = (await import('nodemailer')).default;
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
  });
  return ({ to, subject, text }) => transport.sendMail({ from: smtp.from, to, subject, text });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'user',
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt ?? null,
  };
}

export function createAuthServer(options = {}) {
  const storePath = options.storePath ?? defaultStorePath();
  const store = loadStore(storePath);
  const appUrl = (options.appUrl ?? process.env.APP_URL ?? 'http://localhost:5173').replace(/\/$/, '');
  const isProduction = options.production ?? process.env.NODE_ENV === 'production';
  const loginAttempts = new Map(); // key -> { count, windowStart }

  const persist = () => {
    try {
      saveStore(storePath, store);
    } catch {
      // Persistence failure should not crash auth responses in tests/dev.
    }
  };

  // Seed the initial admin from ADMIN_EMAIL / ADMIN_PASSWORD env vars
  // (see .env.example + README). Idempotent: existing account gets the
  // admin role; otherwise a new admin is created with a scrypt hash in
  // the same format as register(). The password is never logged.
  const seedAdmin = () => {
    const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? '';
    if (!email && !password) return;
    const problems = [];
    if (!email) problems.push('ADMIN_EMAIL is not set');
    else if (validateEmailField(email)) problems.push('ADMIN_EMAIL is not a valid email address');
    if (!password) problems.push('ADMIN_PASSWORD is not set');
    else if (validatePassword(password)) {
      problems.push('ADMIN_PASSWORD must be at least 8 characters with a letter and a number');
    }
    if (problems.length > 0) {
      console.warn(`Admin seeding skipped — ${problems.join('; ')}.`);
      return;
    }
    const existing = store.users.find((u) => u.email === email);
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        persist();
        console.log(`Admin privileges granted to existing account ${email}.`);
      }
      return;
    }
    const salt = randomBytes(16).toString('hex');
    const derived = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
    store.users.push({
      id: randomUUID(),
      name: (process.env.ADMIN_NAME ?? '').trim() || 'Administrator',
      email,
      passwordHash: `${salt}:${derived.toString('hex')}`,
      role: 'admin',
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
    });
    persist();
    console.log(`Admin account created for ${email} (from ADMIN_EMAIL env).`);
  };
  seedAdmin();

  const prune = () => {
    const now = Date.now();
    for (const [key, session] of Object.entries(store.sessions)) {
      if (session.expiresAt < now) delete store.sessions[key];
    }
    for (const [key, token] of Object.entries(store.resetTokens)) {
      if (token.expiresAt < now) delete store.resetTokens[key];
    }
  };

  const getMailer = async () => {
    if (options.mailer !== undefined) return options.mailer;
    if (!createAuthServer._mailerPromise) {
      createAuthServer._mailerPromise = createSmtpMailer().catch(() => null);
    }
    return createAuthServer._mailerPromise;
  };

  const sessionCookie = (token) =>
    `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(
      SESSION_MAX_AGE_MS / 1000,
    )}${isProduction ? '; Secure' : ''}`;

  const clearCookie = () =>
    `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${isProduction ? '; Secure' : ''}`;

  const readSessionToken = (req) => {
    const header = req.headers.cookie ?? '';
    for (const part of header.split(';')) {
      const [name, ...rest] = part.trim().split('=');
      if (name === COOKIE_NAME) return rest.join('=');
    }
    return null;
  };

  const currentUser = (req) => {
    const token = readSessionToken(req);
    if (!token) return null;
    const session = store.sessions[sha256(token)];
    if (!session || session.expiresAt < Date.now()) return null;
    return store.users.find((u) => u.id === session.userId) ?? null;
  };

  const startSession = (res, userId) => {
    prune();
    const token = newToken(32);
    store.sessions[sha256(token)] = {
      userId,
      expiresAt: Date.now() + SESSION_MAX_AGE_MS,
    };
    persist();
    res.setHeader('Set-Cookie', sessionCookie(token));
  };

  const sendJson = (res, status, payload) => {
    const body = JSON.stringify(payload);
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
    });
    res.end(body);
  };

  const readJsonBody = (req) =>
    new Promise((resolve, reject) => {
      const chunks = [];
      let size = 0;
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > 16384) reject(new Error('Request body too large'));
        else chunks.push(chunk);
      });
      req.on('end', () => {
        if (chunks.length === 0) return resolve({});
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        } catch {
          reject(new Error('Invalid JSON body'));
        }
      });
      req.on('error', reject);
    });

  const tooManyAttempts = (key) => {
    const now = Date.now();
    const entry = loginAttempts.get(key);
    if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
      loginAttempts.set(key, { count: 1, windowStart: now });
      return false;
    }
    entry.count += 1;
    return entry.count > LOGIN_MAX_ATTEMPTS;
  };

  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const path = url.pathname;

    try {
      if (path === '/api/auth/me' && req.method === 'GET') {
        const user = currentUser(req);
        if (!user) return sendJson(res, 401, { error: 'Not signed in.', code: 'UNAUTHENTICATED' });
        return sendJson(res, 200, { user: publicUser(user) });
      }

      if (path.startsWith('/api/admin/')) {
        const admin = currentUser(req);
        if (!admin) {
          return sendJson(res, 401, { error: 'Not signed in.', code: 'UNAUTHENTICATED' });
        }
        if (admin.role !== 'admin') {
          return sendJson(res, 403, { error: 'Admin access required.', code: 'FORBIDDEN' });
        }
        prune();
        const now = Date.now();
        const liveSessions = Object.values(store.sessions).filter((s) => s.expiresAt > now);
        const activeIds = new Set(liveSessions.map((s) => s.userId));

        if (path === '/api/admin/stats' && req.method === 'GET') {
          const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
          return sendJson(res, 200, {
            stats: {
              totalUsers: store.users.length,
              activeUsers: activeIds.size,
              activeSessions: liveSessions.length,
              admins: store.users.filter((u) => u.role === 'admin').length,
              signupsLast7Days: store.users.filter((u) => Date.parse(u.createdAt) > weekAgo).length,
            },
          });
        }

        if (path === '/api/admin/users' && req.method === 'GET') {
          const users = store.users
            .map((u) => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role === 'admin' ? 'admin' : 'user',
              createdAt: u.createdAt,
              lastLoginAt: u.lastLoginAt ?? null,
              isActive: activeIds.has(u.id),
            }))
            .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
          return sendJson(res, 200, { users });
        }

        return sendJson(res, 404, { error: 'Not found.', code: 'NOT_FOUND' });
      }

      if (!path.startsWith('/api/auth/')) {
        return sendJson(res, 404, { error: 'Not found.', code: 'NOT_FOUND' });
      }

      if (req.method !== 'POST') {
        return sendJson(res, 405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' });
      }

      // CSRF guard: cross-site form posts cannot set this header.
      if (req.headers['x-nb-request'] !== '1') {
        return sendJson(res, 403, { error: 'Request rejected.', code: 'CSRF' });
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: 'Please send valid JSON.', code: 'BAD_BODY' });
      }

      if (path === '/api/auth/register') {
        const fields = {};
        const nameErr = validateNameField(body.name);
        if (nameErr) fields.name = nameErr;
        const emailErr = validateEmailField(body.email);
        if (emailErr) fields.email = emailErr;
        const pwErr = validatePassword(body.password);
        if (pwErr) fields.password = pwErr;
        if (Object.keys(fields).length > 0) {
          return sendJson(res, 400, { error: 'Please fix the highlighted fields.', code: 'VALIDATION', fields });
        }

        const email = body.email.trim().toLowerCase();
        if (store.users.some((u) => u.email === email)) {
          return sendJson(res, 409, {
            error: 'An account with this email already exists. Try signing in instead.',
            code: 'EMAIL_TAKEN',
            fields: { email: 'An account with this email already exists.' },
          });
        }

        const user = {
          id: randomUUID(),
          name: body.name.trim(),
          email,
          passwordHash: await hashPassword(body.password),
          role: 'user',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        };
        store.users.push(user);
        persist();
        startSession(res, user.id);
        return sendJson(res, 201, { user: publicUser(user) });
      }

      if (path === '/api/auth/login') {
        const fields = {};
        const emailErr = validateEmailField(body.email);
        if (emailErr) fields.email = emailErr;
        if (typeof body.password !== 'string' || !body.password) {
          fields.password = 'Please enter your password.';
        }
        if (Object.keys(fields).length > 0) {
          return sendJson(res, 400, { error: 'Please fix the highlighted fields.', code: 'VALIDATION', fields });
        }

        const email = body.email.trim().toLowerCase();
        const attemptKey = `${req.socket.remoteAddress ?? 'unknown'}:${email}`;
        if (tooManyAttempts(attemptKey)) {
          return sendJson(res, 429, {
            error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
            code: 'RATE_LIMITED',
          });
        }

        const user = store.users.find((u) => u.email === email);
        const ok = user ? await verifyPassword(body.password, user.passwordHash) : false;
        if (!ok) {
          return sendJson(res, 401, {
            error: 'Invalid email or password.',
            code: 'INVALID_CREDENTIALS',
          });
        }

        loginAttempts.delete(attemptKey);
        user.lastLoginAt = new Date().toISOString();
        persist();
        startSession(res, user.id);
        return sendJson(res, 200, { user: publicUser(user) });
      }

      if (path === '/api/auth/logout') {
        const token = readSessionToken(req);
        if (token) delete store.sessions[sha256(token)];
        persist();
        res.setHeader('Set-Cookie', clearCookie());
        return sendJson(res, 200, { ok: true });
      }

      if (path === '/api/auth/forgot-password') {
        const emailErr = validateEmailField(body.email);
        if (emailErr) {
          return sendJson(res, 400, {
            error: 'Please fix the highlighted fields.',
            code: 'VALIDATION',
            fields: { email: emailErr },
          });
        }

        const mailer = await getMailer();
        if (!mailer) {
          return sendJson(res, 503, {
            error:
              'Password reset emails are not configured on this server yet. Please contact us and we will help you regain access to your account.',
            code: 'MAIL_NOT_CONFIGURED',
          });
        }

        const email = body.email.trim().toLowerCase();
        const user = store.users.find((u) => u.email === email);
        if (user) {
          prune();
          const token = newToken(32);
          store.resetTokens[sha256(token)] = {
            userId: user.id,
            expiresAt: Date.now() + RESET_TTL_MS,
          };
          persist();
          const link = `${appUrl}/reset-password?token=${token}`;
          try {
            await mailer({
              to: email,
              subject: 'Reset your Northbridge Education password',
              text: `We received a request to reset your password.\n\nOpen this link within 1 hour to choose a new password:\n${link}\n\nIf you did not request this, you can ignore this email.`,
            });
          } catch (error) {
            // Log only the error code — never messages, addresses, or credentials.
            console.error(
              `Password reset email failed to send (error code: ${error?.code ?? 'unknown'}).`,
            );
            throw error;
          }
        }
        // Generic response either way: never reveal whether an account exists.
        return sendJson(res, 200, {
          message: 'If an account exists for that email, a password reset link is on its way.',
        });
      }

      if (path === '/api/auth/reset-password') {
        const fields = {};
        const pwErr = validatePassword(body.password);
        if (pwErr) fields.password = pwErr;
        if (Object.keys(fields).length > 0) {
          return sendJson(res, 400, { error: 'Please fix the highlighted fields.', code: 'VALIDATION', fields });
        }

        const tokenHash = typeof body.token === 'string' ? sha256(body.token) : '';
        const record = store.resetTokens[tokenHash];
        if (!record || record.expiresAt < Date.now()) {
          return sendJson(res, 400, {
            error: 'This reset link is invalid or has expired. Request a new one.',
            code: 'INVALID_TOKEN',
          });
        }

        const user = store.users.find((u) => u.id === record.userId);
        if (!user) {
          return sendJson(res, 400, { error: 'This reset link is invalid or has expired. Request a new one.', code: 'INVALID_TOKEN' });
        }

        user.passwordHash = await hashPassword(body.password);
        delete store.resetTokens[tokenHash];
        // Invalidate every existing session for this user.
        for (const [key, session] of Object.entries(store.sessions)) {
          if (session.userId === user.id) delete store.sessions[key];
        }
        persist();
        return sendJson(res, 200, { message: 'Your password has been reset. You can now sign in.' });
      }

      return sendJson(res, 404, { error: 'Not found.', code: 'NOT_FOUND' });
    } catch (error) {
      return sendJson(res, 500, {
        error: 'Something went wrong on the server. Please try again.',
        code: 'SERVER_ERROR',
      });
    }
  });

  return server;
}

// Run directly: `node server/server.mjs`
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  loadProjectEnv();
  const port = Number(process.env.PORT ?? 8787);
  const server = createAuthServer();
  server.listen(port, () => {
    console.log(`Auth API listening on http://localhost:${port}`);
    const smtp = resolveSmtpConfig();
    if (smtp.enabled) {
      console.log(`SMTP configured (${smtp.host}:${smtp.port}): password reset emails enabled.`);
      if (smtp.fromIsDefault) {
        console.warn(
          'SMTP_FROM is not set; using a placeholder sender. Set SMTP_FROM to your real sending address.',
        );
      }
    } else if (smtp.problems?.length) {
      console.warn(
        `SMTP configuration is incomplete/invalid — password reset emails are disabled. Fix: ${smtp.problems.join('; ')}.`,
      );
    } else {
      console.log('SMTP is not configured: password reset emails are disabled (set SMTP_HOST etc. in .env to enable).');
    }
  });
}
