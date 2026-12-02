import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { HttpError } from '../utils/http.js';

export function notFound(req, res) {
  res.status(404).json({ success: false, error: { message: 'Endpoint tidak ditemukan' } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Data yang dikirim belum valid',
        details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
      },
    });
  }

  if (err instanceof HttpError) {
    const body = { success: false, error: { message: err.message } };
    if (err.details) body.error.details = err.details;
    return res.status(err.status).json(body);
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ success: false, error: { message: 'Ukuran data terlalu besar' } });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: { message: 'Format JSON tidak valid' } });
  }
  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ success: false, error: { message: 'Data dengan nilai yang sama sudah ada (mis. slug/username)' } });
  }
  if (err?.code === 'ER_ROW_IS_REFERENCED_2' || err?.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(409).json({ success: false, error: { message: 'Data masih terhubung dengan data lain' } });
  }

  // Log detail hanya di server — jangan kirim stack trace / detail DB ke klien.
  console.error(`[error] ${req.method} ${req.originalUrl}`, env.isProd ? err?.message : err);
  return res.status(500).json({ success: false, error: { message: 'Terjadi kesalahan pada server. Coba lagi nanti.' } });
}
