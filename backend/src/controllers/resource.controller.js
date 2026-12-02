import { query, withTransaction } from '../config/db.js';
import { HttpError, asyncHandler, ok, parseId } from '../utils/http.js';
import { slugify } from '../utils/slug.js';
import { idList } from '../validators/common.js';
import { deleteMediaIds } from '../services/media.service.js';
import { serializeRow } from '../services/resources.js';

const ident = (name) => `\`${name}\``;

async function uniqueSlug(table, base, excludeId = null) {
  let candidate = base;
  for (let i = 2; i < 200; i += 1) {
    const rows = await query(`SELECT id FROM ${ident(table)} WHERE slug = ? ${excludeId ? 'AND id <> ?' : ''} LIMIT 1`, excludeId ? [candidate, excludeId] : [candidate]);
    if (!rows[0]) return candidate;
    candidate = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

/** Controller CRUD generik untuk tabel koleksi (skills, projects, dst). */
export function createResourceController(cfg) {
  const { table, schema, columns, media = {}, orderBy } = cfg;
  const updateSchema = schema.partial();

  const findById = async (id) => {
    const rows = await query(`SELECT * FROM ${ident(table)} WHERE id = ? LIMIT 1`, [id]);
    if (!rows[0]) throw new HttpError(404, `${cfg.label} tidak ditemukan`);
    return rows[0];
  };

  const pickColumns = (data) => Object.keys(data).filter((k) => columns.includes(k) && data[k] !== undefined);

  return {
    list: asyncHandler(async (req, res) => {
      const rows = await query(`SELECT * FROM ${ident(table)} ORDER BY ${orderBy}`);
      ok(res, rows.map((r) => serializeRow(r, cfg)));
    }),

    get: asyncHandler(async (req, res) => {
      const row = await findById(parseId(req.params.id));
      ok(res, serializeRow(row, cfg));
    }),

    create: asyncHandler(async (req, res) => {
      const data = schema.parse(req.body);

      if (cfg.hasSlug) {
        data.slug = await uniqueSlug(table, data.slug || slugify(data[cfg.slugSource]));
      }
      if (data.sort_order === undefined && columns.includes('sort_order')) {
        const rows = await query(`SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM ${ident(table)}`);
        data.sort_order = Number(rows[0].next);
      }

      const keys = pickColumns(data);
      const sql = `INSERT INTO ${ident(table)} (${keys.map(ident).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`;
      const result = await query(sql, keys.map((k) => data[k]));
      const row = await findById(Number(result.insertId));
      ok(res, serializeRow(row, cfg), { status: 201, message: `${cfg.label} berhasil ditambahkan` });
    }),

    update: asyncHandler(async (req, res) => {
      const id = parseId(req.params.id);
      const data = updateSchema.parse(req.body);
      await findById(id);

      if (cfg.hasSlug) {
        if (!data.slug) delete data.slug; // kosong = biarkan slug lama
        else data.slug = await uniqueSlug(table, data.slug, id);
      }

      const keys = pickColumns(data);
      if (keys.length === 0) throw new HttpError(400, 'Tidak ada data yang diubah');
      const sql = `UPDATE ${ident(table)} SET ${keys.map((k) => `${ident(k)} = ?`).join(', ')} WHERE id = ?`;
      await query(sql, [...keys.map((k) => data[k]), id]);
      ok(res, serializeRow(await findById(id), cfg), { message: `${cfg.label} berhasil diperbarui` });
    }),

    remove: asyncHandler(async (req, res) => {
      const id = parseId(req.params.id);
      const row = await findById(id);

      await withTransaction(async (conn) => {
        const mediaIds = Object.keys(media).map((f) => row[f]);
        if (cfg.table === 'projects') {
          const imgs = await query('SELECT media_id FROM project_images WHERE project_id = ?', [id], conn);
          mediaIds.push(...imgs.map((i) => i.media_id));
        }
        await query(`DELETE FROM ${ident(table)} WHERE id = ?`, [id], conn); // project_images ikut terhapus (CASCADE)
        await deleteMediaIds(conn, mediaIds);
      });
      ok(res, null, { message: `${cfg.label} berhasil dihapus` });
    }),

    reorder: asyncHandler(async (req, res) => {
      const { ids } = idList.parse(req.body);
      await withTransaction(async (conn) => {
        for (let i = 0; i < ids.length; i += 1) {
          await query(`UPDATE ${ident(table)} SET sort_order = ? WHERE id = ?`, [i + 1, ids[i]], conn);
        }
      });
      ok(res, null, { message: 'Urutan disimpan' });
    }),
  };
}
