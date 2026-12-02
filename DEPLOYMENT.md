# Panduan Deployment

Panduan untuk menjalankan Portfolio Aninda secara online menggunakan GitHub, Vercel, dan database MySQL cloud.

## 1. Persiapan Database

Gunakan database MySQL cloud seperti TiDB Cloud.

1. Buat akun dan cluster database.
2. Siapkan host, port, username, password, dan nama database.
3. Jalankan migrasi database menggunakan konfigurasi cloud.
4. Buat akun admin pertama.

```bash
cd backend
npm run db:migrate
npm run admin:create
```

## 2. Deployment Backend

Backend menggunakan Node.js dan Express.js.

Konfigurasi environment variables yang diperlukan:

- `NODE_ENV`
- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `DB_SSL`
- `JWT_SECRET`
- `CORS_ORIGINS`

Sesuaikan konfigurasi dengan database cloud dan domain frontend.

## 3. Deployment Frontend

Frontend menggunakan React, TypeScript, dan Vite.

1. Hubungkan repository GitHub ke Vercel.
2. Pilih folder `frontend` sebagai Root Directory.
3. Gunakan perintah build `npm run build`.
4. Gunakan folder output `dist`.
5. Atur environment variable `VITE_API_URL` sesuai URL backend.

## 4. Konfigurasi dan Pengujian

Setelah frontend dan backend berhasil di-deploy:

- Hubungkan domain frontend melalui konfigurasi CORS backend.
- Pastikan API dapat terhubung ke database.
- Uji halaman utama dan detail project.
- Uji login Admin Dashboard.
- Uji upload foto dan CV.
- Uji formulir kontak.

## 5. Keamanan

- Jangan mengunggah file `.env` ke GitHub.
- Gunakan `JWT_SECRET` yang kuat dan berbeda untuk production.
- Gunakan HTTPS.
- Batasi CORS hanya untuk domain yang diizinkan.
- Gunakan password admin yang kuat.
- Simpan seluruh kredensial sebagai environment variables di platform deployment.

---

**Catatan:** Deployment backend, frontend, dan database harus menggunakan konfigurasi yang saling terhubung. Perhatikan juga pengaturan cookie lintas domain untuk autentikasi Admin Dashboard.
