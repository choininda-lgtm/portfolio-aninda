import { query, withTransaction } from '../config/db.js';
import { HttpError, asyncHandler, ok, parseId } from '../utils/http.js';
import { idList } from '../validators/common.js';
import { projectImageSchema } from '../validators/schemas.js';
import { insertMedia, deleteMediaIds } from '../services/media.service.js';

const MAX_IMAGES_PER_PROJECT = 12;

async function assertProject(id) {
  const rows = await query('SELECT id FROM projects WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) throw new HttpError(404, 'Project tidak ditemukan');
}

async function findImage(id) {
  const rows = await query('SELECT * FROM project_images WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) throw new HttpError(404, 'Gambar tidak ditemukan');
  return rows[0];
}

export const listImages = asyncHandler(async (req, res) => {
  const projectId = parseId(req.params.id);
  await assertProject(projectId);
  const rows = await query('SELECT id, project_id, media_id, caption, sort_order FROM project_images WHERE project_id = ? ORDER BY sort_order ASC, id ASC', [projectId]);
  ok(res, rows);
});

/** Upload gambar galeri baru (multipart: file + caption). */
export const addImage = asyncHandler(async (req, res) => {
  const projectId = parseId(req.params.id);
  await assertProject(projectId);
  const body = projectImageSchema.parse(req.body || {});

  const created = await withTransaction(async (conn) => {
    const count = await query('SELECT COUNT(*) AS n, COALESCE(MAX(sort_order), 0) AS max_order FROM project_images WHERE project_id = ?', [projectId], conn);
    if (Number(count[0].n) >= MAX_IMAGES_PER_PROJECT) {
      throw new HttpError(400, `Maksimal ${MAX_IMAGES_PER_PROJECT} gambar galeri per project`);
    }
    const mediaId = await insertMedia(conn, req.file);
    const result = await query('INSERT INTO project_images (project_id, media_id, caption, sort_order) VALUES (?, ?, ?, ?)', [projectId, mediaId, body.caption ?? null, body.sort_order ?? Number(count[0].max_order) + 1], conn);
    return Number(result.insertId);
  });
  ok(res, await findImage(created), { status: 201, message: 'Gambar berhasil diunggah' });
});

export const updateImage = asyncHandler(async (req, res) => {
  const id = parseId(req.params.imageId);
  await findImage(id);
  const body = projectImageSchema.partial().parse(req.body || {});
  const keys = Object.keys(body).filter((k) => body[k] !== undefined);
  if (keys.length === 0) throw new HttpError(400, 'Tidak ada data yang diubah');
  await query(`UPDATE project_images SET ${keys.map((k) => `\`${k}\` = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => body[k]), id]);
  ok(res, await findImage(id), { message: 'Gambar berhasil diperbarui' });
});

/** Ganti file gambar (multipart: file). media baru dibuat, media lama dihapus. */
export const replaceImageFile = asyncHandler(async (req, res) => {
  const id = parseId(req.params.imageId);
  const image = await findImage(id);
  await withTransaction(async (conn) => {
    const mediaId = await insertMedia(conn, req.file);
    await query('UPDATE project_images SET media_id = ? WHERE id = ?', [mediaId, id], conn);
    await deleteMediaIds(conn, [image.media_id]);
  });
  ok(res, await findImage(id), { message: 'Gambar berhasil diganti' });
});

export const deleteImage = asyncHandler(async (req, res) => {
  const id = parseId(req.params.imageId);
  const image = await findImage(id);
  await withTransaction(async (conn) => {
    await query('DELETE FROM project_images WHERE id = ?', [id], conn);
    await deleteMediaIds(conn, [image.media_id]);
  });
  ok(res, null, { message: 'Gambar berhasil dihapus' });
});

export const reorderImages = asyncHandler(async (req, res) => {
  const projectId = parseId(req.params.id);
  const { ids } = idList.parse(req.body);
  await withTransaction(async (conn) => {
    for (let i = 0; i < ids.length; i += 1) {
      await query('UPDATE project_images SET sort_order = ? WHERE id = ? AND project_id = ?', [i + 1, ids[i], projectId], conn);
    }
  });
  ok(res, null, { message: 'Urutan galeri disimpan' });
});
