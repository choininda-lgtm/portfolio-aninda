import { query } from '../config/db.js';
import { HttpError, asyncHandler, parseId } from '../utils/http.js';

/**
 * GET /api/media/:id — menyajikan gambar dari BLOB dengan Content-Type yang benar.
 * Hanya gambar (PDF/CV lewat /api/public/cv). Id berubah setiap file diganti, sehingga
 * aman di-cache lama (immutable).
 */
export const serveMedia = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const meta = (await query('SELECT mime_type, size_bytes, sha256, filename FROM media WHERE id = ? LIMIT 1', [id]))[0];
  if (!meta || !meta.mime_type.startsWith('image/')) throw new HttpError(404, 'File tidak ditemukan');

  const etag = `"${meta.sha256}"`;
  res.set({
    'Cache-Control': 'public, max-age=31536000, immutable',
    ETag: etag,
    // Helmet default-nya same-origin; gambar harus bisa dimuat dari domain frontend (Vercel).
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.get('if-none-match') === etag) return res.status(304).end();

  const row = (await query('SELECT data FROM media WHERE id = ? LIMIT 1', [id]))[0];
  if (!row) throw new HttpError(404, 'File tidak ditemukan');
  res.set({
    'Content-Type': meta.mime_type,
    'Content-Length': String(meta.size_bytes),
    'Content-Disposition': `inline; filename="${meta.filename}"`,
  });
  return res.end(row.data);
});
