import { query } from '../config/db.js';
import { HttpError, asyncHandler, ok, parseId } from '../utils/http.js';
import { messageUpdateSchema } from '../validators/schemas.js';

export const getStats = asyncHandler(async (req, res) => {
  const rows = await query(`SELECT
      (SELECT COUNT(*) FROM projects)         AS projects,
      (SELECT COUNT(*) FROM skills)           AS skills,
      (SELECT COUNT(*) FROM certificates)     AS certificates,
      (SELECT COUNT(*) FROM education)        AS education,
      (SELECT COUNT(*) FROM experiences)      AS experiences,
      (SELECT COUNT(*) FROM social_links)     AS social_links,
      (SELECT COUNT(*) FROM contact_messages) AS messages,
      (SELECT COUNT(*) FROM contact_messages WHERE is_read = 0) AS unread_messages`);
  const out = {};
  for (const [k, v] of Object.entries(rows[0])) out[k] = Number(v);
  ok(res, out);
});

const serializeMessage = (m) => ({ ...m, is_read: Boolean(m.is_read) });

export const listMessages = asyncHandler(async (req, res) => {
  const unreadOnly = req.query.filter === 'unread';
  const rows = await query(
    `SELECT id, name, email, subject, message, is_read, read_at, created_at FROM contact_messages ${unreadOnly ? 'WHERE is_read = 0' : ''} ORDER BY created_at DESC, id DESC LIMIT 300`,
  );
  ok(res, rows.map(serializeMessage));
});

export const updateMessage = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const { is_read: isRead = true } = messageUpdateSchema.parse(req.body || {});
  const result = await query('UPDATE contact_messages SET is_read = ?, read_at = ? WHERE id = ?', [isRead, isRead ? new Date() : null, id]);
  if (!result.affectedRows) throw new HttpError(404, 'Pesan tidak ditemukan');
  const row = (await query('SELECT id, name, email, subject, message, is_read, read_at, created_at FROM contact_messages WHERE id = ?', [id]))[0];
  ok(res, serializeMessage(row), { message: isRead ? 'Ditandai sudah dibaca' : 'Ditandai belum dibaca' });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const result = await query('DELETE FROM contact_messages WHERE id = ?', [id]);
  if (!result.affectedRows) throw new HttpError(404, 'Pesan tidak ditemukan');
  ok(res, null, { message: 'Pesan dihapus' });
});
