import fs from 'node:fs';
import mysql from 'mysql2/promise';
import { env } from './env.js';


function sslOptions() {
  if (!env.db.ssl) return undefined;

  const options = {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true,
  };

  if (env.db.sslCa) {
    const ca = env.db.sslCa.includes('-----BEGIN CERTIFICATE-----')
      ? env.db.sslCa.replace(/\\n/g, '\n')
      : fs.readFileSync(env.db.sslCa, 'utf8');

    options.ca = ca;
  }

  return options;
}

/** Konfigurasi koneksi dasar, dipakai pool & script CLI. */
export function connectionConfig(overrides = {}) {
  return {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    ssl: sslOptions(),
    charset: 'utf8mb4',
    timezone: 'Z',
    // DATE dikembalikan sebagai string 'YYYY-MM-DD' agar tidak bergeser zona waktu.
    dateStrings: ['DATE'],
    supportBigNumbers: true,
    ...overrides,
  };
}

export const pool = mysql.createPool({
  ...connectionConfig(),
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,
  idleTimeout: 60_000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10_000,
});

const clean = (params) => params.map((p) => (p === undefined ? null : typeof p === 'boolean' ? (p ? 1 : 0) : p));

/** Query dengan prepared statement (parameterized). */
export async function query(sql, params = [], conn = pool) {
  const [rows] = await conn.execute(sql, clean(params));
  return rows;
}

/** Jalankan callback di dalam transaksi. */
export async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    try {
      await conn.rollback();
    } catch {
      /* abaikan */
    }
    throw err;
  } finally {
    conn.release();
  }
}
