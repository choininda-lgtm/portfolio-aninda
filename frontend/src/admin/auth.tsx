import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ApiError, api, setCsrfToken } from '../api/client';
import { LoadingState } from '../components/States';

type Status = 'loading' | 'authed' | 'anon';
interface AuthCtx {
  status: Status;
  username: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Dipanggil saat request admin ditolak 401 (sesi habis). */
  expire: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .get<{ username: string }>('/api/auth/me')
      .then((u) => {
        if (!alive) return;
        setUsername(u.username);
        setStatus('authed');
      })
      .catch(() => alive && setStatus('anon'));
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (user: string, password: string) => {
    const data = await api.post<{ username: string; csrfToken: string }>('/api/auth/login', { username: user, password });
    setCsrfToken(data.csrfToken);
    setUsername(data.username);
    setStatus('authed');
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      /* cookie sesi tetap dianggap berakhir di sisi klien */
    }
    setCsrfToken(null);
    setUsername(null);
    setStatus('anon');
  }, []);

  const expire = useCallback(() => {
    setCsrfToken(null);
    setUsername(null);
    setStatus('anon');
  }, []);

  const value = useMemo(() => ({ status, username, login, logout, expire }), [status, username, login, logout, expire]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') {
    return (
      <div className="admin-boot">
        <LoadingState label="Memeriksa sesi…" />
      </div>
    );
  }
  if (status === 'anon') return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

export function isUnauthorized(err: unknown): boolean {
  return err instanceof ApiError && err.status === 401;
}
