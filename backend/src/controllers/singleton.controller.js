import { query, withTransaction } from '../config/db.js';
import { HttpError, asyncHandler, ok } from '../utils/http.js';
import { deleteMediaIds } from '../services/media.service.js';
import { serializeRow } from '../services/resources.js';

const ident = (name) => `\`${name}\``;

/** Controller untuk tabel satu-baris: profile & site_settings. */
export function createSingletonController(cfg) {
  const { table, schema, columns, media = {} } = cfg;

  const getRow = async (conn) => {
    const rows = await query(`SELECT * FROM ${ident(table)} ORDER BY id ASC LIMIT 1`, [], conn);
    return rows[0] || null;
  };
  const pick = (data) => Object.keys(data).filter((k) => columns.includes(k) && data[k] !== undefined);

  return {
    get: asyncHandler(async (req, res) => {
      ok(res, serializeRow(await getRow(), cfg));
    }),

    create: asyncHandler(async (req, res) => {
      if (await getRow()) throw new HttpError(409, `${cfg.label} sudah ada. Gunakan edit.`);
      const data = schema.parse(req.body);
      const keys = pick(data);
      if (cfg.fixedId) keys.unshift('id');
      const values = keys.map((k) => (k === 'id' ? cfg.fixedId : data[k]));
      await query(`INSERT INTO ${ident(table)} (${keys.map(ident).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`, values);
      ok(res, serializeRow(await getRow(), cfg), { status: 201, message: `${cfg.label} berhasil dibuat` });
    }),

    /** Upsert: update jika ada, buat jika belum (berguna untuk site_settings). */
    update: asyncHandler(async (req, res) => {
      const data = schema.parse(req.body);
      const keys = pick(data);
      const current = await getRow();
      if (!current) {
        if (!cfg.fixedId) throw new HttpError(404, `${cfg.label} belum dibuat`);
        const ks = ['id', ...keys];
        await query(`INSERT INTO ${ident(table)} (${ks.map(ident).join(', ')}) VALUES (${ks.map(() => '?').join(', ')})`, ks.map((k) => (k === 'id' ? cfg.fixedId : data[k])));
      } else {
        if (keys.length === 0) throw new HttpError(400, 'Tidak ada data yang diubah');
        await query(`UPDATE ${ident(table)} SET ${keys.map((k) => `${ident(k)} = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => data[k]), current.id]);
      }
      ok(res, serializeRow(await getRow(), cfg), { message: `${cfg.label} berhasil disimpan` });
    }),

    remove: asyncHandler(async (req, res) => {
      const current = await getRow();
      if (!current) throw new HttpError(404, `${cfg.label} belum dibuat`);
      await withTransaction(async (conn) => {
        await query(`DELETE FROM ${ident(table)} WHERE id = ?`, [current.id], conn);
        await deleteMediaIds(conn, Object.keys(media).map((f) => current[f]));
      });
      ok(res, null, { message: `${cfg.label} berhasil dihapus` });
    }),
  };
}
