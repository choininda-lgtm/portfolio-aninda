import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { HttpError, asyncHandler, ok } from '../utils/http.js';
import { AUTH_COOKIE, authCookieOptions, signSession } from '../middleware/auth.js';
import { CSRF_COOKIE, issueCsrfToken } from '../middleware/security.js';
import { BCRYPT_ROUNDS, passwordProblems } from '../utils/password.js';
import { loginSchema, changePasswordSchema } from '../validators/schemas.js';

// Hash palsu agar waktu respons login sama untuk username yang tidak ada (anti user-enumeration).
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_ROUNDS);
const INVALID = 'Username atau password salah';

export const csrf = (req, res) => {
  res.set('Cache-Control', 'no-store');
  ok(res, { csrfToken: issueCsrfToken(req, res) });
};

export const login = asyncHandler(async (req, res) => {
  const { username, password } = loginSchema.parse(req.body);

  const rows = await query('SELECT id, username, password_hash, token_version FROM admins WHERE username = ? LIMIT 1', [username]);
  const admin = rows[0];
  const valid = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH);
  if (!admin || !valid) throw new HttpError(401, INVALID);

  await query('UPDATE admins SET last_login_at = UTC_TIMESTAMP() WHERE id = ?', [admin.id]);

  res.cookie(AUTH_COOKIE, signSession(admin), authCookieOptions());
  const csrfToken = issueCsrfToken(req, res, { rotate: true });
  ok(res, { username: admin.username, csrfToken }, { message: 'Login berhasil' });
});

export const logout = (req, res) => {
  res.clearCookie(AUTH_COOKIE, authCookieOptions(false));
  res.clearCookie(CSRF_COOKIE, authCookieOptions(false));
  ok(res, null, { message: 'Berhasil logout' });
};

export const me = (req, res) => {
  ok(res, { username: req.admin.username });
};

export const changePassword = asyncHandler(async (req, res) => {
  const { current_password: current, new_password: next } = changePasswordSchema.parse(req.body);

  const rows = await query('SELECT id, username, password_hash FROM admins WHERE id = ? LIMIT 1', [req.admin.id]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(current, admin.password_hash))) {
    throw new HttpError(400, 'Password saat ini salah');
  }
  const problems = passwordProblems(next, admin.username);
  if (problems.length) throw new HttpError(400, `Password baru harus ${problems.join(', ')}`);

  const hash = await bcrypt.hash(next, BCRYPT_ROUNDS);
  // token_version naik → semua sesi lama otomatis tidak berlaku.
  await query('UPDATE admins SET password_hash = ?, token_version = token_version + 1 WHERE id = ?', [hash, admin.id]);
  const fresh = (await query('SELECT id, token_version FROM admins WHERE id = ?', [admin.id]))[0];
  res.cookie(AUTH_COOKIE, signSession(fresh), authCookieOptions());
  ok(res, null, { message: 'Password berhasil diganti' });
});
