# Panduan Deployment

Urutan: **Database (TiDB Cloud) → Backend (Render) → Frontend (Vercel) → hubungkan CORS**.
Taruh project di GitHub dulu. File `.env` sudah ada di `.gitignore` — jangan pernah commit secret.

## 1) Database — TiDB Cloud (atau MySQL lain)

1. Buat cluster **Serverless** di TiDB Cloud, lalu klik **Connect** → pilih *General* untuk melihat host, port (4000), user, dan buat password.
2. Di komputer kamu, isi `backend/.env` dengan kredensial TiDB:
   ```
   DB_HOST=gateway01.<region>.prod.aws.tidbcloud.com
   DB_PORT=4000
   DB_USER=<prefix>.root
   DB_PASSWORD=<password>
   DB_NAME=test            # atau database lain yang sudah dibuat
   DB_SSL=true
   JWT_SECRET=<48 byte acak>
   ```
3. Jalankan dari folder `backend`:
   ```bash
   npm run db:migrate      # membuat tabel + konten awal
   npm run admin:create    # membuat admin pertama (langsung ke database cloud)
   ```
4. Jangan commit `.env`. Skema memakai foreign key; TiDB ≥ v6.6 mendukungnya. Gambar disimpan sebagai BLOB di tabel `media` (kuota serverless gratis cukup untuk puluhan gambar ≤ 2 MB).

> Provider MySQL lain (Aiven, PlanetScale-compatible, dll): sama, set `DB_SSL=true` bila diwajibkan, atau `DB_SSL_CA=/path/ca.pem` bila meminta CA khusus.

## 2) Backend — Render

1. **New → Web Service** → pilih repo → **Root Directory: `backend`**.
2. Build command: `npm install` · Start command: `npm start` · Health check path: `/api/health`.
3. Environment variables:

| Key | Nilai |
|---|---|
| `NODE_ENV` | `production` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | dari TiDB |
| `DB_SSL` | `true` |
| `JWT_SECRET` | string acak ≥ 32 karakter (berbeda dari lokal) |
| `CORS_ORIGINS` | URL frontend Vercel, mis. `https://aninda.vercel.app` (tanpa `/` di akhir; boleh beberapa, pisah koma) |
| `TRUST_PROXY` | `1` |

   `PORT` diisi otomatis oleh Render. Di production server menolak start jika `JWT_SECRET` < 32 karakter atau `CORS_ORIGINS` kosong/berisi localhost.
4. Setelah deploy, cek `https://<nama>.onrender.com/api/health` → `{"success":true,"data":{"status":"ok"}}`.

Catatan: paket gratis Render *tidur* saat tidak ada trafik, request pertama bisa 30–60 detik. Tidak ada file lokal yang dipakai untuk gambar, jadi redeploy tidak menghapus apa pun.

## 3) Frontend — Vercel

1. **Add New Project** → pilih repo → **Root Directory: `frontend`** (preset Vite terdeteksi otomatis: build `npm run build`, output `dist`).
2. Environment variable:
   ```
   VITE_API_URL=https://<nama>.onrender.com
   ```
   (tanpa `/` di akhir). `vercel.json` sudah berisi rewrite SPA, supaya `/admin/login` dan `/projects/<slug>` tidak 404 saat di-refresh.
3. Deploy, lalu salin URL Vercel kamu.

## 4) Hubungkan keduanya

1. Kembali ke Render → isi `CORS_ORIGINS` dengan URL Vercel (dan domain kustom bila ada) → **redeploy**.
2. Buka `https://<url-vercel>/admin/login` dan login dengan admin yang dibuat di langkah 1.
3. Isi **Profile**, upload foto & CV, isi **Social Links**, dll.

## Cookie lintas domain (penting)

Frontend (`*.vercel.app`) dan backend (`*.onrender.com`) berbeda domain, sehingga cookie sesi dikirim sebagai `SameSite=None; Secure; HttpOnly` (otomatis di production) dan request memakai `credentials: 'include'`. Ini sudah dikonfigurasi.

Namun **Safari dan beberapa browser dengan pemblokiran cookie pihak ketiga** bisa menolak cookie lintas domain, sehingga login admin gagal. Solusi (pilih salah satu):

- **Disarankan:** pakai domain sendiri dengan subdomain yang sama, mis. `www.namakamu.com` (Vercel) dan `api.namakamu.com` (Render *custom domain*). Cookie menjadi *same-site*. Tambahkan kedua origin ke `CORS_ORIGINS`.
- **Alternatif tanpa domain:** buat Vercel *rewrite* agar `/api/*` diteruskan ke Render, lalu **kosongkan** `VITE_API_URL`. Tambahkan ke `frontend/vercel.json` (di atas rewrite SPA):
  ```json
  { "source": "/api/:path*", "destination": "https://<nama>.onrender.com/api/:path*" }
  ```
  Dengan cara ini browser hanya bicara ke domain Vercel, sehingga cookie menjadi *first-party*.

Pengunjung biasa tidak terpengaruh — hanya login admin yang memakai cookie (form kontak tidak butuh cookie).

## Checklist sebelum dipublikasikan

- [ ] `.env` tidak ada di GitHub (`git status` bersih dari `.env`).
- [ ] `JWT_SECRET` production berbeda dari lokal dan acak.
- [ ] `CORS_ORIGINS` hanya berisi domain frontend (https).
- [ ] Admin dibuat dengan password kuat; ganti lewat menu **Akun** bila perlu.
- [ ] Profile, foto, CV, URL GitHub/LinkedIn, dan tanggal sertifikat sudah diisi (lihat **Overview → Kelengkapan portfolio**).
- [ ] Judul & deskripsi SEO di **Site Settings** sudah sesuai.
- [ ] Uji form kontak lalu cek pesan masuk di dashboard.
