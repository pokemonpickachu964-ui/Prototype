/**
 * Client for the Northbridge auth API (server/server.mjs).
 * Sessions live in an HttpOnly cookie set by the server — the frontend
 * never sees or stores tokens.
 */

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  activeSessions: number;
  admins: number;
  signupsLast7Days: number;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  lastLoginAt: string | null;
  isActive: boolean;
}

export class AuthApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

interface ApiResponse {
  user?: AuthUser;
  stats?: AdminStats;
  users?: AdminUserRow[];
  message?: string;
  error?: string;
  code?: string;
  fields?: Record<string, string>;
}

async function request(path: string, init: RequestInit): Promise<ApiResponse> {
  let res: Response;
  try {
    res = await fetch(path, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'x-nb-request': '1',
        ...(init.headers ?? {}),
      },
      ...init,
    });
  } catch {
    throw new AuthApiError(
      0,
      'NETWORK',
      'We could not reach the server. Check your connection and try again.',
    );
  }

  const data = (await res.json().catch(() => ({}))) as ApiResponse;
  if (!res.ok) {
    throw new AuthApiError(
      res.status,
      data.code ?? 'UNKNOWN',
      data.error ?? 'Something went wrong. Please try again.',
      data.fields,
    );
  }
  return data;
}

const post = (body: unknown, path: string) =>
  request(path, { method: 'POST', body: JSON.stringify(body) });

export async function register(name: string, email: string, password: string): Promise<AuthUser> {
  const data = await post({ name, email, password }, '/api/auth/register');
  if (!data.user) throw new AuthApiError(0, 'UNKNOWN', 'Registration failed. Please try again.');
  return data.user;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const data = await post({ email, password }, '/api/auth/login');
  if (!data.user) throw new AuthApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  return data.user;
}

export async function logout(): Promise<void> {
  await post({}, '/api/auth/logout');
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const data = await request('/api/auth/me', { method: 'GET' });
    return data.user ?? null;
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) return null;
    throw error;
  }
}

export async function forgotPassword(email: string): Promise<string> {
  const data = await post({ email }, '/api/auth/forgot-password');
  return data.message ?? 'If an account exists for that email, a password reset link is on its way.';
}

export async function resetPassword(token: string, password: string): Promise<string> {
  const data = await post({ token, password }, '/api/auth/reset-password');
  return data.message ?? 'Your password has been reset. You can now sign in.';
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const data = await request('/api/admin/stats', { method: 'GET' });
  if (!data.stats) throw new AuthApiError(0, 'UNKNOWN', 'Could not load admin statistics.');
  return data.stats;
}

export async function fetchAdminUsers(): Promise<AdminUserRow[]> {
  const data = await request('/api/admin/users', { method: 'GET' });
  return data.users ?? [];
}
