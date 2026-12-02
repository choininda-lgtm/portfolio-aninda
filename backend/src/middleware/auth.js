import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import { HttpError, asyncHandler } from '../utils/http.js';

export const AUTH_COOKIE = 'pf_session';
const JWT_OPTIONS = { issuer: 'portfolio-api', audience: 'portfolio-admin' };

function expiresInMs() {
  const m = /^(\d+)\s*([smhd])$/.exec(env.jwtExpiresIn);
  if (!m) return 8 * 60 * 60 * 1000;
  const unit = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[m[2]];
  return Number(m[1]) * unit;
}

export function authCookieOptions(withMaxAge = true) {
  const opts = { httpOnly: true, secure: env.cookieSecure, sameSite: env.cookieSameSite, path: '/' };
  if (withMaxAge) opts.maxAge = expiresInMs();
  return opts;
}

export function signSession(admin) {
  return jwt.sign({ tv: admin.token_version }, env.jwtSecret, {
    ...JWT_OPTIONS,
    subject: String(admin.id),
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifySession(token) {
  return jwt.verify(token, env.jwtSecret, { ...JWT_OPTIONS, algorithms: ['HS256'] });
}

/** Wajib login sebagai admin. Token dicocokkan dengan token_version di DB (bisa dicabut). */
export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) throw new HttpError(401, 'Silakan login terlebih dahulu');

  let payload;
  try {
    payload = verifySession(token);
  } catch {
    res.clearCookie(AUTH_COOKIE, authCookieOptions(false));
    throw new HttpError(401, 'Sesi berakhir, silakan login kembali');
  }

  const rows = await query('SELECT id, username, token_version FROM admins WHERE id = ? LIMIT 1', [Number(payload.sub)]);
  const admin = rows[0];
  if (!admin || Number(admin.token_version) !== Number(payload.tv)) {
    res.clearCookie(AUTH_COOKIE, authCookieOptions(false));
    throw new HttpError(401, 'Sesi tidak valid, silakan login kembali');
  }

  req.admin = { id: admin.id, username: admin.username, token_version: admin.token_version };
  next();
});
