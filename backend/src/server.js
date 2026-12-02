import { env, assertServerEnv } from './config/env.js';
import { pool } from './config/db.js';
import app from './app.js';

assertServerEnv();

try {
  await pool.query('SELECT 1');
  console.log('[db] Koneksi database OK');
} catch (err) {
  console.error('[db] Tidak dapat terhubung ke database:', err.code || err.message);
  console.error('[db] Periksa DB_* di .env dan pastikan sudah menjalankan: npm run db:migrate');
  process.exit(1);
}

const server = app.listen(env.port, () => {
  console.log(`[server] API berjalan di port ${env.port} (${env.nodeEnv})`);
  console.log(`[server] CORS origins: ${env.corsOrigins.join(', ') || '(kosong)'}`);
});

function shutdown(signal) {
  console.log(`[server] ${signal} diterima, menutup server...`);
  server.close(async () => {
    await pool.end().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => console.error('[unhandledRejection]', reason));
