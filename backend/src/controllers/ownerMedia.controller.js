import { query } from '../config/db.js';
import { HttpError, asyncHandler, ok, parseId } from '../utils/http.js';
import { uploaderFor } from '../middleware/upload.js';
import { replaceOwnerMedia, clearOwnerMedia } from '../services/media.service.js';

/**
 * Middleware: tentukan baris pemilik file + jenis file (image/pdf) dari konfigurasi server.
 * Nama field (mis. cover_media_id) divalidasi terhadap whitelist `media`.
 */
export function resolveOwner({ table, media, singleton = false }) {
  return asyncHandler(async (req, res, next) => {
    const field = req.params.field;
    const kind = Object.prototype.hasOwnProperty.call(media, field) ? media[field] : null;
    if (!kind) throw new HttpError(404, 'Field file tidak ditemukan');

    let id;
    if (singleton) {
      const rows = await query(`SELECT id FROM \`${table}\` ORDER BY id ASC LIMIT 1`);
      if (!rows[0]) throw new HttpError(404, 'Data belum dibuat. Simpan data teks terlebih dahulu.');
      id = rows[0].id;
    } else {
      id = parseId(req.params.id);
    }
    req.owner = { table, id, field, kind };
    next();
  });
}

/** Pilih uploader (gambar 2 MB / PDF 5 MB) sesuai jenis field. */
export const pickUploader = (req, res, next) => uploaderFor(req.owner.kind)(req, res, next);

export const uploadOwnerMedia = asyncHandler(async (req, res) => {
  const mediaId = await replaceOwnerMedia({ ...req.owner, file: req.file });
  ok(res, { field: req.owner.field, media_id: mediaId }, { status: 201, message: 'File berhasil diunggah' });
});

export const deleteOwnerMedia = asyncHandler(async (req, res) => {
  await clearOwnerMedia(req.owner);
  ok(res, { field: req.owner.field, media_id: null }, { message: 'File berhasil dihapus' });
});
