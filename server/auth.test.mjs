import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createAuthServer } from './server.mjs';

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
