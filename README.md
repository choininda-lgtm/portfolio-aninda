# Portfolio Aninda Isti Choiria — Soft Pink Scrapbook

Website portfolio full-stack: **React + TypeScript + Vite** (frontend), **Express + MySQL2** (backend), database **MySQL / MariaDB / TiDB Cloud**.
Semua konten (teks, foto, CV, skills, project, sertifikat) disimpan di database dan bisa diubah lewat **Admin Dashboard** tanpa menyentuh kode.

## Struktur folder

```
portfolio-aninda/
├─ README.md · DEPLOYMENT.md
├─ backend/
│  ├─ database/schema.sql, seed.sql        ← 12 tabel (incl. media BLOB) + konten awal
│  ├─ scripts/migrate.js, create-admin.js, check-syntax.js
│  └─ src/
│     ├─ server.js, app.js
│     ├─ config/      env.js, db.js
│     ├─ middleware/  auth, security (CORS, CSRF, rate limit), upload, errorHandler
│     ├─ validators/  common.js, schemas.js (Zod)
│     ├─ services/    media.service.js, resources.js (whitelist tabel/kolom)
│     ├─ controllers/ auth, public, admin, resource (CRUD generik), singleton, ownerMedia, projectImages, media
│     └─ routes/index.js
└─ frontend/
   ├─ index.html, vite.config.ts, vercel.json
   ├─ public/      favicon.svg, robots.txt
   └─ src/
      ├─ api/       client.ts (fetch + CSRF), types.ts
      ├─ components/ Decor (stiker SVG), Polaroid, Navbar, Footer, Lightbox, States, Reveal …
      ├─ sections/  Hero, About, Skills, Projects, Certificates, Education, Experience, Contact
      ├─ pages/     Home, ProjectDetail, NotFound
      ├─ admin/     AdminApp, AdminLayout, config.tsx, pages/*, components/*
      └─ styles/    tokens, base, scrapbook, site, admin (.css)
```

## Fitur

**Website publik** (satu halaman + detail project): Hero (foto polaroid, headline, tombol View My Projects / Download CV / Contact Me, GitHub & LinkedIn), About, Skills (5 kategori + ikon), Projects (kartu scrapbook, filter kategori, halaman detail + galeri), Certificates (lihat sertifikat dalam lightbox), Education, Experience, Contact (form tersimpan ke database). Responsive, loading / empty / error state, favicon, metadata SEO + Open Graph + JSON-LD dari database.

**Admin dashboard** (`/admin/login`, `/admin/dashboard`): overview + statistik + checklist kelengkapan, CRUD Profile · Skills · Projects · Certificates · Education · Experience · Social Links, galeri project (upload / ganti / hapus / urutkan), Site Settings, pesan kontak (baca / tandai / hapus / balas), ganti password, logout, konfirmasi sebelum hapus, notifikasi sukses/gagal, validasi form, **pratinjau gambar sebelum diunggah**, atur urutan dengan tombol naik/turun.

**Keamanan**: bcrypt (12 rounds), JWT di cookie HttpOnly (+ Secure / SameSite sesuai environment) yang bisa dicabut lewat `token_version`, CSRF (cookie + header), Helmet, CORS whitelist + origin guard, rate limit (login 8/15 mnt, kontak 5/jam, publik, admin), query berparameter, validasi Zod (URL hanya http/https), batas body 100 KB, upload maks 2 MB (gambar) / 5 MB (CV PDF) dengan pengecekan **magic bytes** (bukan percaya MIME/nama dari klien), nama file acak, centralized error handler tanpa stack trace, tanpa registrasi admin publik, tanpa password default (admin dibuat lewat CLI, password dicek kekuatannya).

**Gambar di database**: tabel `media` (BLOB + MIME + nama file + SHA-256), disajikan di `GET /api/media/:id` dengan Content-Type benar dan cache immutable. Tidak ada Base64 dan tidak ada Cloudinary. Karena tersimpan di database, gambar tetap ada setelah redeploy.

## Instalasi (lokal)

Prasyarat: **Node.js ≥ 18.18** dan **MySQL 8 / MariaDB 10.5+** (atau akun TiDB Cloud).

```bash
# 1) dependency
cd backend  && npm install
cd ../frontend && npm install

# 2) konfigurasi backend
cd ../backend
cp .env.example .env
#   isi DB_USER / DB_PASSWORD / DB_NAME, dan buat JWT_SECRET:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
#   tempel hasilnya ke JWT_SECRET= di .env
```

## Membuat database

```bash
cd backend
npm run db:migrate      # membuat database (jika diizinkan), semua tabel, dan konten awal
```
Perintah ini aman diulang: tabel memakai `IF NOT EXISTS`, konten awal hanya dimasukkan jika tabel `profile` masih kosong. Hanya `schema` saja: `npm run db:schema`. Atau jalankan manual `database/schema.sql` lalu `seed.sql` di MySQL client.

## Membuat admin pertama

```bash
cd backend
npm run admin:create
```
Masukkan username dan password (min. 12 karakter, huruf besar + kecil, angka, simbol; tidak boleh memuat username/kata umum). Tidak ada akun bawaan. Lupa password: `npm run admin:reset-password`.

## Menjalankan

```bash
# terminal 1
cd backend  && npm run dev      # http://localhost:5000
# terminal 2
cd frontend && npm run dev      # http://localhost:5173
```
Saat development Vite meneruskan `/api` ke `localhost:5000`, jadi tidak perlu mengatur CORS atau `VITE_API_URL`.

Login admin: buka **http://localhost:5173/admin/login**.

## Cara mengubah foto dan konten

| Mau ubah | Menu admin |
|---|---|
| Nama, headline, deskripsi, tentang saya, minat, email | **Profile** |
| Foto profil, Hero image, foto About, **CV PDF** | **Profile** → bagian file |
| Skill (tambah / hapus / ikon / urutan) | **Skills** |
| Project, cover, galeri, link GitHub & Demo, urutan | **Projects** |
| Sertifikat (foto, penyelenggara, tanggal) | **Certificates** |
| Pendidikan, IPK | **Education** |
| Organisasi / pengalaman | **Experience** |
| Link GitHub, LinkedIn, dll | **Social Links** |
| Judul & deskripsi SEO, footer, status ketersediaan | **Site Settings** |
| Membaca pesan pengunjung | **Pesan** |

Cara upload: pilih file → pratinjau langsung muncul → klik **Simpan**. Tombol Download CV, link GitHub/LinkedIn, dan tombol link di project **muncul otomatis hanya jika sudah diisi** (tidak ada tombol mati di website).

Data awal berasal dari informasi yang kamu berikan. Yang belum ada (URL GitHub/LinkedIn, tanggal sertifikat, periode organisasi, foto, CV) sengaja dikosongkan sebagai placeholder. Gunakan **Overview → Kelengkapan portfolio** sebagai daftar yang perlu dilengkapi. Teks di About adalah draf singkat — silakan edit di Profile.

## Ringkasan API

Publik: `GET /api/public/portfolio` · `GET /api/public/projects/:slug` · `GET /api/public/cv` · `POST /api/public/contact` · `GET /api/media/:id` · `GET /api/health`
Auth: `GET /api/auth/csrf` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me`
Admin (wajib login + header `X-CSRF-Token`): `/api/admin/{profile,settings}` (GET/POST/PUT/DELETE) · `/api/admin/{skills,projects,certificates,education,experiences,social-links}` (GET, POST, PUT/DELETE `/:id`, PUT `/reorder`) · `POST|DELETE /api/admin/<resource>/:id/media/:field` · galeri `/api/admin/projects/:id/images`, `/api/admin/project-images/:id` · `/api/admin/messages` · `/api/admin/stats` · `POST /api/admin/account/password`.
Format respons konsisten: `{ "success": true, "data": … }` atau `{ "success": false, "error": { "message", "details?" } }`.

## Deployment

Lihat **[DEPLOYMENT.md](DEPLOYMENT.md)** (Vercel + Render + TiDB Cloud).

## Pengecekan cepat

```bash
cd backend && npm run check       # cek sintaks semua file backend
cd frontend && npm run typecheck  # cek tipe TypeScript
cd frontend && npm run build      # build production
```
