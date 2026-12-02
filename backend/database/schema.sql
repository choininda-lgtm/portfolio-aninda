-- ============================================================
--  Portfolio Aninda Isti Choiria — Database Schema
--  Kompatibel: MySQL 8+, MariaDB 10.5+, TiDB Cloud (v6.6+)
--  Aman dijalankan berulang (CREATE TABLE IF NOT EXISTS).
-- ============================================================

SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- media: semua file (gambar & CV PDF) disimpan sebagai BLOB.
-- Tabel lain mereferensikan media.id lewat foreign key.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  filename      VARCHAR(80)  NOT NULL COMMENT 'nama acak yang dibuat server',
  original_name VARCHAR(150) NULL COMMENT 'nama asli (sudah disanitasi), hanya informasi',
  mime_type     VARCHAR(50)  NOT NULL,
  size_bytes    INT UNSIGNED NOT NULL,
  sha256        CHAR(64)     NOT NULL,
  data          MEDIUMBLOB   NOT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_media_sha256 (sha256)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username      VARCHAR(60)  NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  token_version INT UNSIGNED NOT NULL DEFAULT 0,
  last_login_at DATETIME     NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profile (
  id                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name            VARCHAR(120) NOT NULL,
  headline             VARCHAR(160) NOT NULL,
  short_bio            VARCHAR(600) NULL,
  about                TEXT         NULL,
  interests            TEXT         NULL COMMENT 'satu minat per baris',
  location             VARCHAR(120) NULL,
  email                VARCHAR(160) NULL,
  phone                VARCHAR(30)  NULL,
  photo_media_id       BIGINT UNSIGNED NULL,
  about_photo_media_id BIGINT UNSIGNED NULL,
  hero_media_id        BIGINT UNSIGNED NULL,
  cv_media_id          BIGINT UNSIGNED NULL,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_profile_photo (photo_media_id),
  KEY idx_profile_about_photo (about_photo_media_id),
  KEY idx_profile_hero (hero_media_id),
  KEY idx_profile_cv (cv_media_id),
  CONSTRAINT fk_profile_photo       FOREIGN KEY (photo_media_id)       REFERENCES media (id) ON DELETE SET NULL,
  CONSTRAINT fk_profile_about_photo FOREIGN KEY (about_photo_media_id) REFERENCES media (id) ON DELETE SET NULL,
  CONSTRAINT fk_profile_hero        FOREIGN KEY (hero_media_id)        REFERENCES media (id) ON DELETE SET NULL,
  CONSTRAINT fk_profile_cv          FOREIGN KEY (cv_media_id)          REFERENCES media (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- category: languages | frontend | backend | database | tools
CREATE TABLE IF NOT EXISTS skills (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(60)  NOT NULL,
  category    VARCHAR(20)  NOT NULL,
  icon        VARCHAR(40)  NULL,
  sort_order  INT          NOT NULL DEFAULT 0,
  is_visible  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_skills_category_order (category, sort_order),
  KEY idx_skills_visible (is_visible)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title          VARCHAR(120) NOT NULL,
  slug           VARCHAR(140) NOT NULL,
  category       VARCHAR(80)  NULL,
  summary        VARCHAR(300) NULL,
  description    TEXT         NULL,
  tech_stack     VARCHAR(500) NULL COMMENT 'dipisah koma',
  features       TEXT         NULL COMMENT 'satu fitur per baris',
  github_url     VARCHAR(500) NULL,
  demo_url       VARCHAR(500) NULL,
  cover_media_id BIGINT UNSIGNED NULL,
  sort_order     INT          NOT NULL DEFAULT 0,
  is_featured    TINYINT(1)   NOT NULL DEFAULT 0,
  is_published   TINYINT(1)   NOT NULL DEFAULT 1,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_projects_slug (slug),
  KEY idx_projects_published_order (is_published, sort_order),
  KEY idx_projects_cover (cover_media_id),
  CONSTRAINT fk_projects_cover FOREIGN KEY (cover_media_id) REFERENCES media (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS project_images (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id  INT UNSIGNED NOT NULL,
  media_id    BIGINT UNSIGNED NOT NULL,
  caption     VARCHAR(200) NULL,
  sort_order  INT          NOT NULL DEFAULT 0,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_project_images_project_order (project_id, sort_order),
  KEY idx_project_images_media (media_id),
  CONSTRAINT fk_project_images_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
  CONSTRAINT fk_project_images_media   FOREIGN KEY (media_id)   REFERENCES media (id)    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS certificates (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title           VARCHAR(160) NOT NULL,
  issuer          VARCHAR(160) NULL,
  issue_date      DATE         NULL,
  credential_id   VARCHAR(120) NULL,
  credential_url  VARCHAR(500) NULL,
  description     VARCHAR(1000) NULL,
  image_media_id  BIGINT UNSIGNED NULL,
  sort_order      INT          NOT NULL DEFAULT 0,
  is_visible      TINYINT(1)   NOT NULL DEFAULT 1,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_certificates_visible_order (is_visible, sort_order),
  KEY idx_certificates_image (image_media_id),
  CONSTRAINT fk_certificates_image FOREIGN KEY (image_media_id) REFERENCES media (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS education (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  institution      VARCHAR(160) NOT NULL,
  degree           VARCHAR(60)  NULL,
  major            VARCHAR(120) NULL,
  start_year       SMALLINT UNSIGNED NULL,
  end_year         SMALLINT UNSIGNED NULL,
  graduation_date  DATE         NULL,
  gpa              DECIMAL(4,2) NULL,
  gpa_scale        DECIMAL(4,2) NULL,
  description      TEXT         NULL,
  sort_order       INT          NOT NULL DEFAULT 0,
  is_visible       TINYINT(1)   NOT NULL DEFAULT 1,
  created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_education_visible_order (is_visible, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- type: organization | committee | volunteer | work | other
CREATE TABLE IF NOT EXISTS experiences (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  organization  VARCHAR(160) NOT NULL,
  position      VARCHAR(160) NOT NULL,
  type          VARCHAR(20)  NOT NULL DEFAULT 'organization',
  period        VARCHAR(100) NULL,
  description   TEXT         NULL COMMENT 'satu tanggung jawab per baris',
  sort_order    INT          NOT NULL DEFAULT 0,
  is_visible    TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_experiences_visible_order (is_visible, sort_order),
  KEY idx_experiences_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- platform: github | linkedin | email | instagram | website | other
CREATE TABLE IF NOT EXISTS social_links (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  platform    VARCHAR(20)  NOT NULL,
  label       VARCHAR(60)  NOT NULL,
  url         VARCHAR(500) NOT NULL,
  sort_order  INT          NOT NULL DEFAULT 0,
  is_visible  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_social_links_visible_order (is_visible, sort_order),
  KEY idx_social_links_platform (platform)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(160) NOT NULL,
  subject     VARCHAR(150) NULL,
  message     TEXT         NOT NULL,
  is_read     TINYINT(1)   NOT NULL DEFAULT 0,
  read_at     DATETIME     NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_contact_messages_read_created (is_read, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- site_settings: satu baris (id = 1) berisi pengaturan website.
CREATE TABLE IF NOT EXISTS site_settings (
  id                 TINYINT UNSIGNED NOT NULL,
  site_title         VARCHAR(120) NOT NULL,
  site_description   VARCHAR(300) NULL,
  site_keywords      VARCHAR(300) NULL,
  footer_text        VARCHAR(200) NULL,
  contact_intro      VARCHAR(600) NULL,
  availability_text  VARCHAR(80)  NULL,
  show_availability  TINYINT(1)   NOT NULL DEFAULT 1,
  og_image_media_id  BIGINT UNSIGNED NULL,
  created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_site_settings_og (og_image_media_id),
  CONSTRAINT fk_site_settings_og FOREIGN KEY (og_image_media_id) REFERENCES media (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
