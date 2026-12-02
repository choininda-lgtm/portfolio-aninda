/**
 * Menjalankan database/schema.sql (dan seed.sql bila tabel profile masih kosong).
 *   npm run db:migrate      → schema + konten awal
 *   npm run db:schema       → schema saja
 * Aman dijalankan berulang.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { env } from '../src/config/env.js';
import { connectionConfig } from '../src/config/db.js';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../database');
const withSeed = !process.argv.includes('--no-seed');

/** Pecah file SQL menjadi statement, menghormati string bertanda kutip dan komentar. */
export function splitSql(sql) {
  const out = [];
  let buf = '';
  let quote = null;
  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    const next = sql[i + 1];
    if (quote) {
      buf += ch;
      if (ch === '\\') {
        buf += next ?? '';
        i += 1;
      } else if (ch === quote) {
        if (next === quote) {
          buf += next;
          i += 1;
        } else quote = null;
      }
      continue;
    }
    if (ch === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      buf += ch;
      continue;
    }
    if (ch === ';') {
      if (buf.trim()) out.push(buf.trim());
      buf = '';
      continue;
    }
    buf += ch;
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

async function run() {
  if (!/^[A-Za-z0-9_]+$/.test(env.db.database)) {
    throw new Error('DB_NAME hanya boleh huruf, angka, dan underscore.');
  }

  // 1) Buat database jika belum ada (di TiDB Cloud biasanya sudah ada / tidak ada izin → dilewati).
  try {
    const bootstrap = await mysql.createConnection(connectionConfig({ database: undefined }));
    await bootstrap.query(`CREATE DATABASE IF NOT EXISTS \`${env.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await bootstrap.end();
  } catch (err) {
    console.warn(`[migrate] Lewati pembuatan database (${err.code || err.message}). Pastikan database "${env.db.database}" sudah ada.`);
  }

  const conn = await mysql.createConnection(connectionConfig());
  try {
    const schema = splitSql(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8'));
    for (const stmt of schema) await conn.query(stmt);
    console.log(`[migrate] Schema OK (${schema.length} statement)`);

    if (withSeed) {
      const [rows] = await conn.query('SELECT COUNT(*) AS n FROM profile');
      if (Number(rows[0].n) === 0) {
        const seed = splitSql(fs.readFileSync(path.join(dir, 'seed.sql'), 'utf8'));
        for (const stmt of seed) await conn.query(stmt);
        console.log(`[migrate] Konten awal dimasukkan (${seed.length} statement)`);
      } else {
        console.log('[migrate] Konten awal dilewati (tabel profile sudah berisi data)');
      }
    }
  } finally {
    await conn.end();
  }
  console.log('[migrate] Selesai ✔');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run().catch((err) => {
    console.error('[migrate] Gagal:', err.code ? `${err.code} — ${err.message}` : err.message);
    process.exit(1);
  });
}
