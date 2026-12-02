import { useCallback, useState } from 'react';
import { ApiError, api } from '../api/client';

export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'date' | 'url' | 'email';

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  min?: number;
  step?: number | 'any';
  options?: { value: string; label: string }[];
  help?: string;
  placeholder?: string;
  rows?: number;
  half?: boolean; // tampil setengah lebar di layar lebar
  defaultValue?: string | boolean;
  validate?: (value: string) => string | null;
}

export interface MediaDef {
  field: string;
  label: string;
  kind?: 'image' | 'pdf';
  help?: string;
}

export type Values = Record<string, string | boolean>;
export type Errors = Record<string, string>;
export type Row = { id: number } & Record<string, unknown>;

export function initialValues(fields: FieldDef[], row?: Record<string, unknown> | null): Values {
  const out: Values = {};
  for (const f of fields) {
    const raw = row ? row[f.name] : undefined;
    if (f.type === 'checkbox') out[f.name] = row ? Boolean(raw) : Boolean(f.defaultValue ?? false);
    else if (raw === null || raw === undefined) out[f.name] = row ? '' : String(f.defaultValue ?? '');
    else out[f.name] = String(raw);
  }
  return out;
}

const isHttp = (v: string) => /^https?:\/\/\S+$/i.test(v);
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function validateValues(fields: FieldDef[], values: Values): Errors {
  const errors: Errors = {};
  for (const f of fields) {
    if (f.type === 'checkbox') continue;
    const v = String(values[f.name] ?? '').trim();
    if (!v) {
      if (f.required) errors[f.name] = `${f.label} wajib diisi`;
      continue;
    }
    if (f.type !== 'number' && f.max && v.length > f.max) errors[f.name] = `Maksimal ${f.max} karakter`;
    else if (f.type === 'url' && !isHttp(v)) errors[f.name] = 'URL harus diawali http:// atau https://';
    else if (f.type === 'email' && !isEmail(v)) errors[f.name] = 'Format email tidak valid';
    else if (f.type === 'number') {
      const n = Number(v.replace(',', '.'));
      if (Number.isNaN(n)) errors[f.name] = 'Harus berupa angka';
      else if (f.min !== undefined && n < f.min) errors[f.name] = `Minimal ${f.min}`;
      else if (f.max !== undefined && n > f.max) errors[f.name] = `Maksimal ${f.max}`;
    } else if (f.validate) {
      const msg = f.validate(v);
      if (msg) errors[f.name] = msg;
    }
  }
  return errors;
}

export function toPayload(fields: FieldDef[], values: Values): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = values[f.name];
    if (f.type === 'checkbox') out[f.name] = Boolean(v);
    else if (f.type === 'number') out[f.name] = String(v).trim() === '' ? null : Number(String(v).replace(',', '.'));
    else out[f.name] = String(v ?? '');
  }
  return out;
}

/** Ubah detail validasi dari server (zod) menjadi pesan per field. */
export function serverErrors(err: unknown): Errors {
  const out: Errors = {};
  if (err instanceof ApiError && err.details) {
    for (const d of err.details) if (d.field && !out[d.field]) out[d.field] = d.message;
  }
  return out;
}

/* ---------------- File (gambar / PDF) ---------------- */
export interface MediaState {
  file: File | null;
  remove: boolean;
}
export type MediaMap = Record<string, MediaState>;

export const IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE = 2 * 1024 * 1024;
export const MAX_PDF = 5 * 1024 * 1024;

export function checkFile(file: File, kind: 'image' | 'pdf'): string | null {
  if (kind === 'pdf') {
    if (file.type !== 'application/pdf') return 'File harus berformat PDF';
    if (file.size > MAX_PDF) return 'Ukuran PDF maksimal 5 MB';
    return null;
  }
  if (!IMAGE_MIME.includes(file.type)) return 'Gunakan gambar JPG, PNG, atau WEBP';
  if (file.size > MAX_IMAGE) return `Ukuran gambar maksimal 2 MB (file ini ${(file.size / 1024 / 1024).toFixed(1)} MB)`;
  return null;
}

export function emptyMedia(defs: MediaDef[] = []): MediaMap {
  return Object.fromEntries(defs.map((d) => [d.field, { file: null, remove: false }]));
}

/** Unggah / hapus file yang tertunda setelah data teks tersimpan. Mengembalikan daftar kegagalan. */
export async function applyMedia(base: string, defs: MediaDef[], state: MediaMap): Promise<string[]> {
  const failures: string[] = [];
  for (const d of defs) {
    const s = state[d.field];
    if (!s) continue;
    try {
      if (s.file) await api.upload(`${base}/media/${d.field}`, s.file);
      else if (s.remove) await api.del(`${base}/media/${d.field}`);
    } catch (err) {
      failures.push(`${d.label}: ${err instanceof Error ? err.message : 'gagal'}`);
    }
  }
  return failures;
}

export function useBusy() {
  const [busy, setBusy] = useState(false);
  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true);
    try {
      return await fn();
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, run };
}
