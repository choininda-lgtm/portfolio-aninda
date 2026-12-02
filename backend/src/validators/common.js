import { z } from 'zod';

// Karakter kontrol (kecuali tab, \n, \r) dibuang dari semua input teks.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export const clean = (v) => (typeof v === 'string' ? v.replace(CONTROL, '').trim() : v);
const emptyToNull = (v) => {
  const c = clean(v);
  return c === '' ? null : c;
};
const emptyToUndefined = (v) => (v === '' || v === null || v === undefined ? undefined : v);

const TEXT_ERR = { required_error: 'Wajib diisi', invalid_type_error: 'Harus berupa teks' };

/** Teks wajib. */
export const str = (max, min = 1) =>
  z.preprocess(
    clean,
    z
      .string(TEXT_ERR)
      .min(min, min === 1 ? 'Wajib diisi' : `Minimal ${min} karakter`)
      .max(max, `Maksimal ${max} karakter`),
  );

/** Teks opsional: string kosong → null. */
export const optStr = (max) =>
  z.preprocess(emptyToNull, z.string({ invalid_type_error: 'Harus berupa teks' }).max(max, `Maksimal ${max} karakter`).nullable()).optional();

export function isHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/** URL opsional — hanya http/https (menolak javascript:, data:, dll). */
export const optUrl = (max = 500) =>
  z
    .preprocess(
      emptyToNull,
      z
        .string({ invalid_type_error: 'Harus berupa teks' })
        .max(max, `Maksimal ${max} karakter`)
        .refine(isHttpUrl, 'URL harus diawali http:// atau https://')
        .nullable(),
    )
    .optional();

export const email = (max = 160) =>
  z.preprocess(clean, z.string(TEXT_ERR).min(1, 'Wajib diisi').max(max, `Maksimal ${max} karakter`).email('Format email tidak valid'));

export const optEmail = (max = 160) =>
  z.preprocess(emptyToNull, z.string().max(max, `Maksimal ${max} karakter`).email('Format email tidak valid').nullable()).optional();

const validDate = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v; // menolak 2026-02-31
};
export const optDate = () =>
  z.preprocess(emptyToNull, z.string().refine(validDate, 'Format tanggal harus YYYY-MM-DD').nullable()).optional();

export const optInt = (min, max) =>
  z
    .preprocess(
      (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
      z.number({ invalid_type_error: 'Harus berupa angka' }).int('Harus bilangan bulat').min(min, `Minimal ${min}`).max(max, `Maksimal ${max}`).nullable(),
    )
    .optional();

export const optDecimal = (min, max) =>
  z
    .preprocess(
      (v) => (v === '' || v === null || v === undefined ? null : Number(String(v).replace(',', '.'))),
      z.number({ invalid_type_error: 'Harus berupa angka' }).min(min, `Minimal ${min}`).max(max, `Maksimal ${max}`).nullable(),
    )
    .optional();

export const sortOrder = () =>
  z
    .preprocess(
      (v) => (emptyToUndefined(v) === undefined ? undefined : Number(v)),
      z.number({ invalid_type_error: 'Harus berupa angka' }).int().min(0).max(100000).optional(),
    )
    .optional();

export const bool = () =>
  z
    .preprocess(
      (v) => {
        if (v === true || v === 'true' || v === '1' || v === 1) return true;
        if (v === false || v === 'false' || v === '0' || v === 0) return false;
        return v;
      },
      z.boolean({ invalid_type_error: 'Harus true/false' }),
    )
    .optional();

export const oneOf = (values) => z.enum(values, { errorMap: () => ({ message: `Pilihan tidak valid (${values.join(', ')})` }) });

export const idList = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(500),
});
