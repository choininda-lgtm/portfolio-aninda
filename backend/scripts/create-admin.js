/**
 * Membuat admin pertama dengan aman (tidak ada registrasi publik, tidak ada password default).
 *   npm run admin:create                 → buat admin baru (ditolak jika username sudah ada)
 *   npm run admin:reset-password         → ganti password admin yang sudah ada
 *
 * Mode non-interaktif (opsional): ADMIN_USERNAME dan ADMIN_PASSWORD di environment.
 */
import readline from 'node:readline';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import { connectionConfig } from '../src/config/db.js';
import { BCRYPT_ROUNDS, passwordProblems } from '../src/utils/password.js';

const reset = process.argv.includes('--reset');

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (str) => {
        if (str.includes(question)) rl.output.write(str);
        else rl.output.write('*'.repeat(str.replace(/[\r\n]/g, '').length));
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function main() {
  let username = (process.env.ADMIN_USERNAME || '').trim();
  let password = process.env.ADMIN_PASSWORD || '';

  if (!username) username = (await ask('Username admin: ')).trim();
  if (!/^[A-Za-z0-9_.-]{3,60}$/.test(username)) {
    throw new Error('Username 3–60 karakter: huruf, angka, titik, underscore, atau strip.');
  }

  if (!password) {
    password = await ask('Password (min. 12 karakter, huruf besar+kecil, angka, simbol): ', { hidden: true });
    const confirm = await ask('Ulangi password: ', { hidden: true });
    if (password !== confirm) throw new Error('Konfirmasi password tidak sama.');
  }
  const problems = passwordProblems(password, username);
  if (problems.length) throw new Error(`Password belum kuat — harus ${problems.join(', ')}.`);

  const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const conn = await mysql.createConnection(connectionConfig());
  try {
    const [rows] = await conn.execute('SELECT id FROM admins WHERE username = ? LIMIT 1', [username]);
    if (rows.length && !reset) {
      throw new Error(`Admin "${username}" sudah ada. Gunakan "npm run admin:reset-password" untuk mengganti password.`);
    }
    if (!rows.length && reset) throw new Error(`Admin "${username}" tidak ditemukan.`);

    if (rows.length) {
      // token_version naik → semua sesi login lama otomatis tidak berlaku
      await conn.execute('UPDATE admins SET password_hash = ?, token_version = token_version + 1 WHERE id = ?', [hash, rows[0].id]);
      console.log(`\n✔ Password admin "${username}" berhasil diganti.`);
    } else {
      await conn.execute('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [username, hash]);
      console.log(`\n✔ Admin "${username}" berhasil dibuat. Login di /admin/login`);
    }
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(`\n✖ ${err.code ? `${err.code} — ` : ''}${err.message}`);
  process.exit(1);
});
