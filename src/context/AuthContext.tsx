import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchCurrentUser,
  login as apiLogin,
  logout as apiLogout,
  register as apiRegister,
  type AuthUser,
} from '../lib/authApi';

type AuthStatus = 'loading' | 'authed' | 'guest';

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  /** True when a previously signed-in session is no longer valid (expired). */
  sessionExpired: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const HAD_SESSION_KEY = 'nb.hadSession';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchCurrentUser()
      .then((current) => {
        if (cancelled) return;
        if (current) {
          setUser(current);
          setStatus('authed');
          try {
            window.localStorage.setItem(HAD_SESSION_KEY, '1');
          } catch {
            /* storage optional */
          }
        } else {
          setStatus('guest');
          let hadSession = false;
          try {
            hadSession = window.localStorage.getItem(HAD_SESSION_KEY) === '1';
          } catch {
            hadSession = false;
          }
          if (hadSession) setSessionExpired(true);
        }
      })
      .catch(() => {
        // Network/server unavailable: treat as signed out, not expired.
        if (!cancelled) setStatus('guest');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const markSignedIn = useCallback((next: AuthUser) => {
    setUser(next);
    setStatus('authed');
    setSessionExpired(false);
    try {
      window.localStorage.setItem(HAD_SESSION_KEY, '1');
    } catch {
      /* storage optional */
    }
    return next;
  }, []);

  const login = useCallback(
    async (email: string, password: string) => markSignedIn(await apiLogin(email, password)),
    [markSignedIn],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) =>
      markSignedIn(await apiRegister(name, email, password)),
    [markSignedIn],
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // Clear local state regardless; the server session may already be gone.
    }
    setUser(null);
    setStatus('guest');
    setSessionExpired(false);
    try {
      window.localStorage.removeItem(HAD_SESSION_KEY);
    } catch {
      /* storage optional */
    }
  }, []);

  const value = useMemo(
    () => ({ user, status, sessionExpired, login, register, logout }),
    [user, status, sessionExpired, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
