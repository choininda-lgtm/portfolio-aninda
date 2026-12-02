import crypto from 'node:crypto';
import path from 'node:path';
import { query, withTransaction } from '../config/db.js';
import { EXTENSION_BY_MIME } from '../middleware/upload.js';
import { HttpError } from '../utils/http.js';

/** Nama asli dari pengguna tidak dipercaya: hanya disimpan sebagai informasi setelah disanitasi. */
export function safeOriginalName(name) {
  const base = path.basename(String(name || '')).replace(/[^\w .()-]/g, '_').slice(0, 150);
  return base || null;
}

/** Simpan file (Buffer) ke tabel media sebagai BLOB. Mengembalikan id media. */
export async function insertMedia(conn, file) {
  const mime = file.detectedMime;
  const filename = `${crypto.randomBytes(12).toString('hex')}${EXTENSION_BY_MIME[mime]}`;
  const sha256 = crypto.createHash('sha256').update(file.buffer).digest('hex');
  const result = await query(
    'INSERT INTO media (filename, original_name, mime_type, size_bytes, sha256, data) VALUES (?, ?, ?, ?, ?, ?)',
    [filename, safeOriginalName(file.originalname), mime, file.buffer.length, sha256, file.buffer],
    conn,
  );
  return Number(result.insertId);
}

export async function deleteMediaIds(conn, ids) {
  const unique = [...new Set(ids.filter((v) => v !== null && v !== undefined).map(Number))].filter(Number.isSafeInteger);
  for (const id of unique) {
    await query('DELETE FROM media WHERE id = ?', [id], conn);
  }
}

/**
 * Ganti (atau isi pertama kali) file pada kolom media milik sebuah baris.
 * `table` dan `field` selalu berasal dari konfigurasi server (whitelist), bukan dari input pengguna.
 */
export async function replaceOwnerMedia({ table, id, field, file }) {
  return withTransaction(async (conn) => {
    const rows = await query(`SELECT \`${field}\` AS media_id FROM \`${table}\` WHERE id = ? FOR UPDATE`, [id], conn);
    if (!rows[0]) throw new HttpError(404, 'Data tidak ditemukan');
    const newId = await insertMedia(conn, file);
    await query(`UPDATE \`${table}\` SET \`${field}\` = ? WHERE id = ?`, [newId, id], conn);
    await deleteMediaIds(conn, [rows[0].media_id]);
    return newId;
  });
}

export async function clearOwnerMedia({ table, id, field }) {
  return withTransaction(async (conn) => {
    const rows = await query(`SELECT \`${field}\` AS media_id FROM \`${table}\` WHERE id = ? FOR UPDATE`, [id], conn);
    if (!rows[0]) throw new HttpError(404, 'Data tidak ditemukan');
    await query(`UPDATE \`${table}\` SET \`${field}\` = NULL WHERE id = ?`, [id], conn);
    await deleteMediaIds(conn, [rows[0].media_id]);
  });
}
