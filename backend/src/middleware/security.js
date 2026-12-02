import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { HttpError } from '../utils/http.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/* ---------------- CORS ---------------- */
export const corsOptions = {
  origin(origin, callback) {
    // Request tanpa Origin (curl, server-to-server, same-origin GET) tetap diproses;
    // proteksi state-changing tetap dijaga oleh originGuard + CSRF + auth.
    if (!origin) return callback(null, true);
    return callback(null, env.corsOrigins.includes(origin));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  maxAge: 600,
};

/** Tolak request yang mengubah data jika Origin tidak ada di whitelist. */
export function originGuard(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const origin = req.get('origin');
  if (origin && !env.corsOrigins.includes(origin.replace(/\/+$/, ''))) {
    return next(new HttpError(403, 'Origin tidak diizinkan'));
  }
  return next();
}

/* ---------------- CSRF (synchronizer token via cookie + header) ---------------- */
export const CSRF_COOKIE = 'pf_csrf';

function csrfCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 12 * 60 * 60 * 1000,
  };
}

/**
 * Token dikirim ke frontend lewat body JSON (hanya bisa dibaca origin yang lolos CORS)
 * dan disimpan di cookie HttpOnly. Request yang mengubah data wajib mengirim header
 * X-CSRF-Token yang sama dengan cookie.
 */
export function issueCsrfToken(req, res, { rotate = false } = {}) {
  let token = req.cookies?.[CSRF_COOKIE];
  if (rotate || !token || !/^[a-f0-9]{64}$/.test(token)) {
    token = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE, token, csrfCookieOptions());
  }
  return token;
}

export function requireCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const cookieToken = req.cookies?.[CSRF_COOKIE] || '';
  const headerToken = req.get('x-csrf-token') || '';
  const valid =
    cookieToken.length === 64 &&
    headerToken.length === 64 &&
    crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken));
  if (!valid) return next(new HttpError(403, 'Token keamanan (CSRF) tidak valid. Muat ulang halaman lalu coba lagi.'));
  return next();
}

/* ---------------- Rate limit ---------------- */
function limiter({ windowMs, limit, message, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler: (req, res) => res.status(429).json({ success: false, error: { message } }),
  });
}

export const publicLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.',
});

export const mediaLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 1500,
  message: 'Terlalu banyak permintaan gambar. Coba lagi nanti.',
});

export const loginLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  skipSuccessfulRequests: true,
  message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.',
});

export const contactLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: 'Kamu sudah mengirim beberapa pesan. Coba lagi dalam 1 jam ya.',
});

export const adminLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  message: 'Terlalu banyak permintaan ke dashboard. Coba lagi nanti.',
});
