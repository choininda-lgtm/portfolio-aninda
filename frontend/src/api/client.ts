import { useCallback, useEffect, useRef, useState } from 'react';

/** Kosong saat development (Vite proxy). Isi VITE_API_URL di production. */
const BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').trim().replace(/\/+$/, '');

export const apiUrl = (path: string) => `${BASE}${path}`;
export const mediaUrl = (id?: number | null) => (id ? apiUrl(`/api/media/${id}`) : null);
export const cvUrl = () => apiUrl('/api/public/cv');

export interface FieldIssue {
  field: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  details?: FieldIssue[];
  constructor(status: number, message: string, details?: FieldIssue[]) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

let csrfToken: string | null = null;

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const needsCsrf = method !== 'GET' && !path.startsWith('/api/public/');
  if (needsCsrf) headers['X-CSRF-Token'] = await ensureCsrf();

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // browser mengatur boundary multipart sendiri
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  try {
    return await fetch(apiUrl(path), { method, headers, body: payload, credentials: 'include' });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet kamu.');
  }
}

async function ensureCsrf(force = false): Promise<string> {
  if (csrfToken && !force) return csrfToken;
  let res: Response;
  try {
    res = await fetch(apiUrl('/api/auth/csrf'), { credentials: 'include', headers: { Accept: 'application/json' } });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet kamu.');
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.data?.csrfToken) throw new ApiError(res.status, 'Gagal menyiapkan sesi keamanan.');
  csrfToken = json.data.csrfToken as string;
  return csrfToken;
}

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

async function request<T>(method: string, path: string, body?: unknown, retried = false): Promise<T> {
  const res = await send(method, path, body);
  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const message: string = json?.error?.message ?? `Terjadi kesalahan (${res.status})`;
    // Token CSRF kedaluwarsa/tidak cocok → ambil token baru lalu coba sekali lagi.
    if (res.status === 403 && /csrf/i.test(message) && !retried) {
      await ensureCsrf(true);
      return request<T>(method, path, body, true);
    }
    throw new ApiError(res.status, message, json?.error?.details);
  }
  return (json?.data ?? null) as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  del: <T>(path: string) => request<T>('DELETE', path),
  upload: <T>(path: string, file: File, extra?: Record<string, string>) => {
    const form = new FormData();
    if (extra) Object.entries(extra).forEach(([k, v]) => form.append(k, v)); // field teks sebelum file
    form.append('file', file);
    return request<T>('POST', path, form);
  },
};

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
  setData: (value: T | null) => void;
}

/** Hook sederhana untuk memuat data: loading / error / data + reload. */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    loaderRef
      .current()
      .then((value) => {
        if (alive) setData(value);
      })
      .catch((err: unknown) => {
        if (alive) setError(err instanceof Error ? err.message : 'Gagal memuat data');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload, setData };
}
