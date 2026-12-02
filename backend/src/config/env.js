import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

function bool(value, fallback = false) {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function list(value) {
  return String(value || '')
    .split(',')
    .map((v) => v.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

const sameSiteRaw = (process.env.COOKIE_SAMESITE || '').toLowerCase();
const cookieSameSite = ['lax', 'strict', 'none'].includes(sameSiteRaw)
  ? sameSiteRaw
  : isProd
    ? 'none'
    : 'lax';

export const env = Object.freeze({
  nodeEnv,
  isProd,
  port: Number(process.env.PORT) || 5000,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'portfolio_db',
    ssl: bool(process.env.DB_SSL, false),
    sslCa: process.env.DB_SSL_CA || '',
  },
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  corsOrigins: list(process.env.CORS_ORIGINS),
  cookieSameSite,
  // SameSite=None wajib Secure; di production selalu Secure.
  cookieSecure: isProd || cookieSameSite === 'none',
  trustProxy: Number.isFinite(Number(process.env.TRUST_PROXY)) && process.env.TRUST_PROXY !== ''
    ? Number(process.env.TRUST_PROXY)
    : 1,
});

/** Validasi konfigurasi yang wajib ada sebelum server menerima request. */
export function assertServerEnv() {
  const problems = [];
  if (env.jwtSecret.length < 32) problems.push('JWT_SECRET wajib diisi minimal 32 karakter acak.');
  if (env.isProd && env.corsOrigins.length === 0) problems.push('CORS_ORIGINS wajib diisi di production.');
  if (env.isProd && env.corsOrigins.some((o) => /localhost|127\.0\.0\.1/.test(o))) {
    problems.push('CORS_ORIGINS production tidak boleh berisi localhost.');
  }
  if (problems.length) {
    console.error('\n[config] Konfigurasi belum lengkap:\n - ' + problems.join('\n - ') + '\n');
    process.exit(1);
  }
}
