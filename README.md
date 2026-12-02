# Portfolio Aninda Isti Choiria

Personal portfolio website dengan desain **Soft Pink Scrapbook**, dibangun menggunakan React, TypeScript, Express.js, dan MySQL.

Website ini menampilkan profil, pendidikan, pengalaman, keterampilan, proyek, sertifikat, serta informasi kontak. Dilengkapi Admin Dashboard untuk mengelola konten dan mengunggah gambar tanpa perlu mengubah kode secara manual.

## ✨ Fitur Utama

- **Portfolio Website:** Menampilkan profil, skills, projects, certificates, education, dan experience.
- **Admin Dashboard:** Mengelola konten website melalui halaman admin.
- **Image Upload:** Mengunggah dan mengelola foto serta galeri proyek.
- **Contact Form:** Menerima pesan dari pengunjung.
- **Responsive Design:** Tampilan menyesuaikan berbagai ukuran perangkat.
- **Database Integration:** Menyimpan konten dan media menggunakan MySQL/MariaDB.

## 🛠️ Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | MySQL / MariaDB |
| Authentication | JWT, bcrypt |
| Styling | CSS |

## 🚀 Menjalankan Project

**1. Install dependencies**

```bash
cd backend
npm install

cd ../frontend
npm install
```

**2. Konfigurasi database**

Salin `backend/.env.example` menjadi `.env`, lalu sesuaikan konfigurasi database dan JWT secret.

**3. Jalankan migrasi database**

```bash
cd backend
npm run db:migrate
```

**4. Buat akun admin**

```bash
npm run admin:create
```

**5. Jalankan aplikasi**

Terminal pertama:

```bash
cd backend
npm run dev
```

Terminal kedua:

```bash
cd frontend
npm run dev
```

Website berjalan di `http://localhost:5173`.

Admin Dashboard dapat diakses melalui `http://localhost:5173/admin/login`.

## 📁 Struktur Project

```text
portfolio-aninda/
├── backend/
├── frontend/
├── README.md
└── DEPLOYMENT.md
```

## 🌐 Deployment

Panduan deployment tersedia di [DEPLOYMENT.md](./DEPLOYMENT.md).

---

**Developed by Aninda Isti Choiria**  
Personal Portfolio Website | 2026
