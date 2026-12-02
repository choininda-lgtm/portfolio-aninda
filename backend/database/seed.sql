-- ============================================================
--  Konten awal (initial content) — hanya berisi data yang sudah
--  diberikan. Data yang belum ada dibiarkan kosong (NULL) dan bisa
--  dilengkapi lewat Admin Dashboard. Dijalankan otomatis oleh
--  `npm run db:migrate` HANYA jika tabel profile masih kosong.
-- ============================================================

SET NAMES utf8mb4;

INSERT INTO profile (full_name, headline, short_bio, about, interests, location, email) VALUES (
  'Aninda Isti Choiria',
  'Fresh Graduate Informatika | Software Developer',
  'Lulusan S1 Informatika Universitas Gunadarma yang tertarik pada software development, web & backend development, artificial intelligence, serta data & database.',
  'Halo! Saya Aninda Isti Choiria, lulusan S1 Informatika Universitas Gunadarma dengan IPK 3,57/4,00.\n\nSaya tertarik pada pengembangan perangkat lunak, khususnya web dan backend development, serta artificial intelligence dan pengelolaan data. Saya juga telah memperoleh sertifikasi BNSP Insinyur Data Madya (Associate Data Engineer).\n\n(Silakan sesuaikan teks ini melalui Admin Dashboard → Profile.)',
  'Software Development\nWeb Development\nBackend Development\nArtificial Intelligence\nData & Database',
  NULL,
  NULL
);

INSERT INTO skills (name, category, icon, sort_order) VALUES
  ('Python',        'languages', 'python',     1),
  ('JavaScript',    'languages', 'javascript', 2),
  ('TypeScript',    'languages', 'typescript', 3),
  ('Java',          'languages', 'java',       4),
  ('PHP',           'languages', 'php',        5),
  ('Kotlin',        'languages', 'kotlin',     6),
  ('React.js',      'frontend',  'react',      1),
  ('HTML',          'frontend',  'html',       2),
  ('CSS',           'frontend',  'css',        3),
  ('Node.js',       'backend',   'nodejs',     1),
  ('Express.js',    'backend',   'express',    2),
  ('Python Flask',  'backend',   'flask',      3),
  ('SQL',           'database',  'sql',        1),
  ('MySQL',         'database',  'mysql',      2),
  ('MariaDB',       'database',  'mariadb',    3),
  ('PostgreSQL',    'database',  'postgresql', 4),
  ('TensorFlow',    'tools',     'tensorflow', 1),
  ('OpenCV',        'tools',     'opencv',     2),
  ('MediaPipe',     'tools',     'mediapipe',  3);

INSERT INTO projects (title, slug, category, summary, description, tech_stack, features, github_url, demo_url, sort_order, is_featured, is_published) VALUES
(
  'BISINDO Recognition', 'bisindo-recognition', 'AI / Computer Vision',
  'Aplikasi pengenalan Bahasa Isyarat Indonesia (BISINDO) melalui kamera.',
  'Aplikasi untuk mengenali bahasa isyarat BISINDO. Pengguna dapat menggunakan kamera untuk mengenali alfabet dan kosakata BISINDO.',
  'React.js, TypeScript, Vite, Python Flask, MediaPipe',
  'Pengenalan alfabet BISINDO melalui kamera\nPengenalan kosakata BISINDO melalui kamera',
  NULL, NULL, 1, 1, 1
),
(
  'SayHi!', 'sayhi', 'Mobile App',
  'Aplikasi Android edukasi untuk orang tua dan anak.',
  'Aplikasi Android edukasi untuk orang tua dan anak yang dibangun menggunakan Android Studio. Materi berfokus pada edukasi aktivitas, keluarga, dan keadaan.',
  'Android Studio',
  'Materi edukasi aktivitas\nMateri edukasi keluarga\nMateri edukasi keadaan',
  NULL, NULL, 2, 0, 1
),
(
  'Warung Sembako', 'warung-sembako', 'Web App',
  'Website katalog dan pengelolaan toko sembako.',
  'Website katalog dan pengelolaan toko sembako dengan panel admin untuk mengelola produk, varian, dan stok, serta checkout melalui WhatsApp.',
  'React.js, TypeScript, Vite, Node.js, Express.js, MariaDB/MySQL',
  'Pengelolaan produk\nPengelolaan varian produk\nPengelolaan stok\nPanel admin\nCheckout melalui WhatsApp',
  NULL, NULL, 3, 1, 1
);

INSERT INTO certificates (title, issuer, issue_date, description, sort_order) VALUES (
  'Insinyur Data Madya (Associate Data Engineer)',
  'BNSP — Badan Nasional Sertifikasi Profesi',
  NULL,
  'Sertifikasi kompetensi BNSP pada skema Insinyur Data Madya (Associate Data Engineer).',
  1
);

INSERT INTO education (institution, degree, major, start_year, end_year, graduation_date, gpa, gpa_scale, sort_order) VALUES (
  'Universitas Gunadarma', 'S1', 'Informatika', NULL, 2026, '2026-08-28', 3.57, 4.00, 1
);

INSERT INTO experiences (organization, position, type, period, description, sort_order) VALUES
  ('BEM FTI',            'Staf Bisnis & Kemitraan',                       'organization', NULL, NULL, 1),
  ('FTI EXPO',           'Kepala Divisi Peralatan/Keperluan/Konsumsi',    'committee',    NULL, NULL, 2),
  ('PKKMB BEM',          'Media Kreatif',                                 'committee',    NULL, NULL, 3),
  ('Gunadarma Mengabdi', 'Divisi Konsumsi',                               'committee',    NULL, NULL, 4);

-- Link sosial disembunyikan (is_visible = 0) sampai URL asli diisi lewat dashboard.
INSERT INTO social_links (platform, label, url, sort_order, is_visible) VALUES
  ('github',   'GitHub',   'https://github.com/',          1, 0),
  ('linkedin', 'LinkedIn', 'https://www.linkedin.com/in/', 2, 0);

INSERT INTO site_settings (id, site_title, site_description, site_keywords, footer_text, contact_intro, availability_text, show_availability) VALUES (
  1,
  'Aninda Isti Choiria — Software Developer Portfolio',
  'Portfolio Aninda Isti Choiria, Fresh Graduate S1 Informatika Universitas Gunadarma dan Software Developer.',
  'Aninda Isti Choiria, portfolio, software developer, web developer, backend developer, informatika, Universitas Gunadarma',
  'Dibuat dengan ♡ oleh Aninda Isti Choiria',
  'Punya peluang kerja, kolaborasi, atau ingin menyapa? Kirim pesan lewat formulir ini dan saya akan membalas secepatnya.',
  'Open to opportunities',
  1
);
