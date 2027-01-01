import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createAuthServer, loadProjectEnv, resolveSmtpConfig } from './server.mjs';

const HEADERS = { 'Content-Type': 'application/json', 'x-nb-request': '1' };

let server;
let base;
let storePath;
let sentMail = [];
let cookie = '';

async function api(path, { method = 'POST', body, headers = HEADERS, rawCookie } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { ...headers, ...(rawCookie ? { Cookie: rawCookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') ?? '' };
}

before(async () => {
  storePath = join(mkdtempSync(join(tmpdir(), 'nb-auth-')), 'auth-store.json');
  sentMail = [];
  server = createAuthServer({
    storePath,
    appUrl: 'http://localhost:5173',
    mailer: async (mail) => {
      sentMail.push(mail);
    },
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('rejects requests without the CSRF header', async () => {
  const res = await api('/api/auth/login', {
    body: { email: 'a@b.com', password: 'password1' },
    headers: { 'Content-Type': 'application/json' },
  });
  assert.equal(res.status, 403);
  assert.equal(res.data.code, 'CSRF');
});

test('validates registration input on the server', async () => {
  const res = await api('/api/auth/register', {
    body: { name: 'A', email: 'not-an-email', password: 'short' },
  });
  assert.equal(res.status, 400);
  assert.ok(res.data.fields.name);
  assert.ok(res.data.fields.email);
  assert.ok(res.data.fields.password);
});

test('registers, hashes the password, and persists a session via cookie', async () => {
  const res = await api('/api/auth/register', {
    body: { name: 'Test User', email: 'Test@Example.com', password: 'correct-horse-9' },
  });
  assert.equal(res.status, 201);
  assert.equal(res.data.user.email, 'test@example.com');
  assert.ok(!('passwordHash' in res.data.user));
  assert.match(res.setCookie, /nb_session=/);
  assert.match(res.setCookie, /HttpOnly/);
  cookie = res.setCookie.split(';')[0];

  const stored = readFileSync(storePath, 'utf8');
  assert.ok(!stored.includes('correct-horse-9'), 'plaintext password must never be stored');

  const me = await api('/api/auth/me', { method: 'GET', rawCookie: cookie });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.email, 'test@example.com');
});

test('rejects duplicate registration with 409', async () => {
  const res = await api('/api/auth/register', {
    body: { name: 'Another', email: 'test@example.com', password: 'password123' },
  });
  assert.equal(res.status, 409);
  assert.equal(res.data.code, 'EMAIL_TAKEN');
});

test('rejects wrong passwords with a generic error, accepts correct ones', async () => {
  const bad = await api('/api/auth/login', {
    body: { email: 'test@example.com', password: 'wrong-pass-1' },
  });
  assert.equal(bad.status, 401);
  assert.equal(bad.data.code, 'INVALID_CREDENTIALS');

  const unknown = await api('/api/auth/login', {
    body: { email: 'nobody@example.com', password: 'whatever-1' },
  });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.data.code, 'INVALID_CREDENTIALS');

  const good = await api('/api/auth/login', {
    body: { email: 'test@example.com', password: 'correct-horse-9' },
  });
  assert.equal(good.status, 200);
  cookie = good.setCookie.split(';')[0];
});

test('me returns 401 without a session', async () => {
  const res = await api('/api/auth/me', { method: 'GET' });
  assert.equal(res.status, 401);
});

test('forgot-password emails a reset link and reset changes the password', async () => {
  const forgot = await api('/api/auth/forgot-password', {
    body: { email: 'test@example.com' },
  });
  assert.equal(forgot.status, 200);
  assert.equal(sentMail.length, 1);

  const match = sentMail[0].text.match(/token=([a-f0-9]+)/);
  assert.ok(match, 'reset email should contain a token link');
  const token = match[1];

  const weak = await api('/api/auth/reset-password', { body: { token, password: 'short' } });
  assert.equal(weak.status, 400);

  const reset = await api('/api/auth/reset-password', {
    body: { token, password: 'brand-new-pass-2' },
  });
  assert.equal(reset.status, 200);

  // Token is single-use.
  const reuse = await api('/api/auth/reset-password', {
    body: { token, password: 'another-pass-3' },
  });
  assert.equal(reuse.status, 400);
  assert.equal(reuse.data.code, 'INVALID_TOKEN');

  // Old password no longer works; new one does.
  const oldLogin = await api('/api/auth/login', {
    body: { email: 'test@example.com', password: 'correct-horse-9' },
  });
  assert.equal(oldLogin.status, 401);
  const newLogin = await api('/api/auth/login', {
    body: { email: 'test@example.com', password: 'brand-new-pass-2' },
  });
  assert.equal(newLogin.status, 200);
});

test('forgot-password for an unknown email still returns generic 200 and sends nothing', async () => {
  const before2 = sentMail.length;
  const res = await api('/api/auth/forgot-password', { body: { email: 'ghost@example.com' } });
  assert.equal(res.status, 200);
  assert.equal(sentMail.length, before2);
});

test('logout destroys the session', async () => {
  const login = await api('/api/auth/login', {
    body: { email: 'test@example.com', password: 'brand-new-pass-2' },
  });
  const sessionCookie = login.setCookie.split(';')[0];

  const out = await api('/api/auth/logout', { rawCookie: sessionCookie });
  assert.equal(out.status, 200);

  const me = await api('/api/auth/me', { method: 'GET', rawCookie: sessionCookie });
  assert.equal(me.status, 401);
});

test('forgot-password without mail configuration returns honest 503', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'nb-auth-nomail-'));
  const noMailServer = createAuthServer({ storePath: join(dir, 'store.json'), mailer: null });
  await new Promise((resolve) => noMailServer.listen(0, '127.0.0.1', resolve));
  try {
    const res = await fetch(`http://127.0.0.1:${noMailServer.address().port}/api/auth/forgot-password`, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ email: 'test@example.com' }),
    });
    assert.equal(res.status, 503);
    const data = await res.json();
    assert.equal(data.code, 'MAIL_NOT_CONFIGURED');
  } finally {
    await new Promise((resolve) => noMailServer.close(resolve));
  }
});

test('resolveSmtpConfig: blank/missing SMTP_HOST means disabled, no problems', () => {
  assert.deepEqual(resolveSmtpConfig({}), { enabled: false });
  assert.deepEqual(resolveSmtpConfig({ SMTP_HOST: '   ' }), { enabled: false });
});

test('resolveSmtpConfig: host alone enables with defaults (port 587, no auth)', () => {
  const cfg = resolveSmtpConfig({ SMTP_HOST: 'smtp.example.com' });
  assert.equal(cfg.enabled, true);
  assert.equal(cfg.host, 'smtp.example.com');
  assert.equal(cfg.port, 587);
  assert.equal(cfg.secure, false);
  assert.equal(cfg.user, undefined);
  assert.equal(cfg.fromIsDefault, true);
});

test('resolveSmtpConfig: incomplete auth and bad port/secure are named problems (no values)', () => {
  const onlyUser = resolveSmtpConfig({ SMTP_HOST: 'h', SMTP_USER: 'someone' });
  assert.equal(onlyUser.enabled, false);
  assert.ok(onlyUser.problems.some((s) => s.includes('SMTP_PASS')));

  const onlyPass = resolveSmtpConfig({ SMTP_HOST: 'h', SMTP_PASS: 'secret-value' });
  assert.equal(onlyPass.enabled, false);
  assert.ok(onlyPass.problems.some((s) => s.includes('SMTP_USER')));
  assert.ok(!JSON.stringify(onlyPass).includes('secret-value'));

  const badPort = resolveSmtpConfig({ SMTP_HOST: 'h', SMTP_PORT: 'not-a-port' });
  assert.equal(badPort.enabled, false);
  assert.ok(badPort.problems.some((s) => s.includes('SMTP_PORT')));

  const badSecure = resolveSmtpConfig({ SMTP_HOST: 'h', SMTP_SECURE: 'yes' });
  assert.equal(badSecure.enabled, false);
  assert.ok(badSecure.problems.some((s) => s.includes('SMTP_SECURE')));
});

test('resolveSmtpConfig: full valid config parses port/secure/from', () => {
  const cfg = resolveSmtpConfig({
    SMTP_HOST: 'smtp.example.com',
    SMTP_PORT: '465',
    SMTP_SECURE: 'true',
    SMTP_USER: 'u@example.com',
    SMTP_PASS: 'p',
    SMTP_FROM: 'Northbridge <u@example.com>',
  });
  assert.equal(cfg.enabled, true);
  assert.equal(cfg.port, 465);
  assert.equal(cfg.secure, true);
  assert.equal(cfg.from, 'Northbridge <u@example.com>');
  assert.equal(cfg.fromIsDefault, false);
});

test('loadProjectEnv loads .env values without overriding real env vars', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nb-env-'));
  const file = join(dir, '.env');
  writeFileSync(file, 'NB_TEST_FROM_FILE=loaded\nNB_TEST_PRESET=from-file\n');
  process.env.NB_TEST_PRESET = 'from-real-env';
  try {
    assert.equal(loadProjectEnv(file), true);
    assert.equal(process.env.NB_TEST_FROM_FILE, 'loaded');
    assert.equal(process.env.NB_TEST_PRESET, 'from-real-env');
    assert.equal(loadProjectEnv(join(dir, 'missing.env')), false);
  } finally {
    delete process.env.NB_TEST_FROM_FILE;
    delete process.env.NB_TEST_PRESET;
  }
});
