import { SKILL_ICONS } from '../lib/icons';
import { formatDate, formatGpa } from '../lib/format';
import type { FieldDef, MediaDef, Row } from './forms';
import { ProjectGallery } from './components/ProjectGallery';
import type { ReactNode } from 'react';

export interface ResourceConfig {
  endpoint: string;
  singular: string;
  plural: string;
  fields: FieldDef[];
  media?: MediaDef[];
  title: (r: Row) => string;
  subtitle?: (r: Row) => string;
  badges?: (r: Row) => string[];
  thumb?: (r: Row) => number | null;
  orderable?: boolean;
  group?: (r: Row) => string;
  groupLabel?: (key: string) => string;
  extra?: (r: Row | null) => ReactNode;
  emptyText: string;
}

const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
const visibleBadge = (key: string) => (r: Row) => (r[key] ? [] : ['Disembunyikan']);

export const SKILL_CATEGORY_OPTIONS = [
  { value: 'languages', label: 'Programming Languages' },
  { value: 'frontend', label: 'Frontend Development' },
  { value: 'backend', label: 'Backend Development' },
  { value: 'database', label: 'Database' },
  { value: 'tools', label: 'Tools & Technologies' },
];

export const RESOURCES: Record<string, ResourceConfig> = {
  skills: {
    endpoint: '/api/admin/skills',
    singular: 'Skill',
    plural: 'Skills',
    emptyText: 'Belum ada skill. Klik "Tambah" untuk membuat yang pertama.',
    fields: [
      { name: 'name', label: 'Nama skill', type: 'text', required: true, max: 60, half: true },
      { name: 'category', label: 'Kategori', type: 'select', required: true, options: SKILL_CATEGORY_OPTIONS, half: true, defaultValue: 'languages' },
      { name: 'icon', label: 'Ikon', type: 'select', options: Object.entries(SKILL_ICONS).map(([value, v]) => ({ value, label: v.label })), help: 'Jika kosong, dipakai ikon code umum.' },
      { name: 'is_visible', label: 'Tampilkan di website', type: 'checkbox', defaultValue: true },
    ],
    title: (r) => str(r.name),
    subtitle: (r) => str(r.icon) && `ikon: ${str(r.icon)}`,
    badges: visibleBadge('is_visible'),
    orderable: true,
    group: (r) => str(r.category),
    groupLabel: (k) => SKILL_CATEGORY_OPTIONS.find((o) => o.value === k)?.label ?? k,
  },
  projects: {
    endpoint: '/api/admin/projects',
    singular: 'Project',
    plural: 'Projects',
    emptyText: 'Belum ada project.',
    fields: [
      { name: 'title', label: 'Nama project', type: 'text', required: true, max: 120, half: true },
      { name: 'category', label: 'Kategori project', type: 'text', max: 80, half: true, placeholder: 'mis. Web App' },
      { name: 'slug', label: 'Slug URL', type: 'text', max: 140, help: 'Kosongkan agar dibuat otomatis dari nama. Hanya huruf kecil, angka, dan tanda hubung.', validate: (v) => (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) ? null : 'Hanya huruf kecil, angka, dan tanda hubung') },
      { name: 'summary', label: 'Ringkasan singkat', type: 'textarea', max: 300, rows: 2, help: 'Tampil di kartu project.' },
      { name: 'description', label: 'Deskripsi lengkap', type: 'textarea', max: 5000, rows: 6, help: 'Pisahkan paragraf dengan baris kosong.' },
      { name: 'tech_stack', label: 'Teknologi', type: 'text', max: 500, help: 'Pisahkan dengan koma. Contoh: React.js, TypeScript, Express.js' },
      { name: 'features', label: 'Fitur utama', type: 'textarea', max: 3000, rows: 5, help: 'Satu fitur per baris.' },
      { name: 'github_url', label: 'GitHub URL', type: 'url', max: 500, half: true, placeholder: 'https://github.com/…' },
      { name: 'demo_url', label: 'Live Demo URL', type: 'url', max: 500, half: true, placeholder: 'https://…' },
      { name: 'is_featured', label: 'Tandai sebagai featured', type: 'checkbox' },
      { name: 'is_published', label: 'Tampilkan di website', type: 'checkbox', defaultValue: true },
    ],
    media: [{ field: 'cover_media_id', label: 'Cover image' }],
    title: (r) => str(r.title),
    subtitle: (r) => [r.category, r.tech_stack].map(str).filter(Boolean).join(' · '),
    badges: (r) => [r.is_published ? '' : 'Draft', r.is_featured ? 'Featured' : ''].filter(Boolean),
    thumb: (r) => (r.cover_media_id as number | null) ?? null,
    orderable: true,
    extra: (r) =>
      r ? (
        <ProjectGallery projectId={r.id} />
      ) : (
        <p className="field__hint">Simpan project terlebih dahulu, lalu galeri gambar bisa ditambahkan.</p>
      ),
  },
  certificates: {
    endpoint: '/api/admin/certificates',
    singular: 'Sertifikat',
    plural: 'Certificates',
    emptyText: 'Belum ada sertifikat.',
    fields: [
      { name: 'title', label: 'Nama sertifikat', type: 'text', required: true, max: 160 },
      { name: 'issuer', label: 'Penyelenggara', type: 'text', max: 160, half: true },
      { name: 'issue_date', label: 'Tanggal penerbitan', type: 'date', half: true },
      { name: 'credential_id', label: 'ID sertifikat', type: 'text', max: 120, half: true },
      { name: 'credential_url', label: 'URL verifikasi', type: 'url', max: 500, half: true },
      { name: 'description', label: 'Deskripsi singkat', type: 'textarea', max: 1000, rows: 3 },
      { name: 'is_visible', label: 'Tampilkan di website', type: 'checkbox', defaultValue: true },
    ],
    media: [{ field: 'image_media_id', label: 'Foto sertifikat' }],
    title: (r) => str(r.title),
    subtitle: (r) => [r.issuer, r.issue_date ? formatDate(str(r.issue_date)) : ''].map(str).filter(Boolean).join(' · '),
    badges: visibleBadge('is_visible'),
    thumb: (r) => (r.image_media_id as number | null) ?? null,
    orderable: true,
  },
  education: {
    endpoint: '/api/admin/education',
    singular: 'Pendidikan',
    plural: 'Education',
    emptyText: 'Belum ada data pendidikan.',
    fields: [
      { name: 'institution', label: 'Nama universitas / sekolah', type: 'text', required: true, max: 160 },
      { name: 'degree', label: 'Jenjang', type: 'text', max: 60, half: true, placeholder: 'mis. S1' },
      { name: 'major', label: 'Program studi', type: 'text', max: 120, half: true },
      { name: 'start_year', label: 'Tahun masuk', type: 'number', min: 1950, max: 2100, step: 1, half: true },
      { name: 'end_year', label: 'Tahun lulus', type: 'number', min: 1950, max: 2100, step: 1, half: true },
      { name: 'graduation_date', label: 'Tanggal kelulusan', type: 'date', half: true },
      { name: 'gpa', label: 'IPK', type: 'number', min: 0, max: 10, step: 0.01, half: true },
      { name: 'gpa_scale', label: 'Skala IPK', type: 'number', min: 0, max: 10, step: 0.01, half: true, help: 'mis. 4,00' },
      { name: 'description', label: 'Deskripsi', type: 'textarea', max: 3000, rows: 3 },
      { name: 'is_visible', label: 'Tampilkan di website', type: 'checkbox', defaultValue: true },
    ],
    title: (r) => str(r.institution),
    subtitle: (r) => [[r.degree, r.major].map(str).filter(Boolean).join(' '), r.gpa != null ? `IPK ${formatGpa(Number(r.gpa))}` : ''].filter(Boolean).join(' · '),
    badges: visibleBadge('is_visible'),
    orderable: true,
  },
  experiences: {
    endpoint: '/api/admin/experiences',
    singular: 'Pengalaman',
    plural: 'Experience',
    emptyText: 'Belum ada pengalaman / organisasi.',
    fields: [
      { name: 'organization', label: 'Organisasi / kegiatan', type: 'text', required: true, max: 160 },
      { name: 'position', label: 'Posisi', type: 'text', required: true, max: 160 },
      {
        name: 'type',
        label: 'Jenis',
        type: 'select',
        required: true,
        half: true,
        defaultValue: 'organization',
        options: [
          { value: 'organization', label: 'Organisasi' },
          { value: 'committee', label: 'Kepanitiaan' },
          { value: 'volunteer', label: 'Volunteer' },
          { value: 'work', label: 'Pekerjaan' },
          { value: 'other', label: 'Lainnya' },
        ],
      },
      { name: 'period', label: 'Periode', type: 'text', max: 100, half: true, placeholder: 'mis. 2023 – 2024' },
      { name: 'description', label: 'Deskripsi tanggung jawab', type: 'textarea', max: 3000, rows: 5, help: 'Satu poin per baris.' },
      { name: 'is_visible', label: 'Tampilkan di website', type: 'checkbox', defaultValue: true },
    ],
    title: (r) => str(r.organization),
    subtitle: (r) => [r.position, r.period].map(str).filter(Boolean).join(' · '),
    badges: visibleBadge('is_visible'),
    orderable: true,
  },
  'social-links': {
    endpoint: '/api/admin/social-links',
    singular: 'Social link',
    plural: 'Social Links',
    emptyText: 'Belum ada social link.',
    fields: [
      {
        name: 'platform',
        label: 'Platform',
        type: 'select',
        required: true,
        half: true,
        defaultValue: 'github',
        options: ['github', 'linkedin', 'email', 'instagram', 'website', 'other'].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) })),
      },
      { name: 'label', label: 'Label', type: 'text', required: true, max: 60, half: true },
      { name: 'url', label: 'URL', type: 'text', required: true, max: 500, help: 'https://… atau mailto:email@domain.com', validate: (v) => (/^https?:\/\/\S+$/i.test(v) || /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(v) ? null : 'Gunakan https://… atau mailto:alamat@email.com') },
      { name: 'is_visible', label: 'Tampilkan di website', type: 'checkbox', help: 'Link bawaan disembunyikan sampai kamu mengisi URL aslinya.' },
    ],
    title: (r) => str(r.label),
    subtitle: (r) => str(r.url),
    badges: visibleBadge('is_visible'),
    orderable: true,
  },
};

export const PROFILE_FIELDS: FieldDef[] = [
  { name: 'full_name', label: 'Nama lengkap', type: 'text', required: true, max: 120, half: true },
  { name: 'headline', label: 'Professional headline', type: 'text', required: true, max: 160, half: true },
  { name: 'short_bio', label: 'Deskripsi singkat (Hero)', type: 'textarea', max: 600, rows: 3 },
  { name: 'about', label: 'Tentang saya (About)', type: 'textarea', max: 6000, rows: 8, help: 'Pisahkan paragraf dengan baris kosong.' },
  { name: 'interests', label: 'Minat bidang IT', type: 'textarea', max: 1000, rows: 4, help: 'Satu minat per baris.' },
  { name: 'location', label: 'Lokasi', type: 'text', max: 120, half: true },
  { name: 'email', label: 'Email', type: 'email', max: 160, half: true },
  { name: 'phone', label: 'No. telepon (opsional)', type: 'text', max: 30, half: true },
];
export const PROFILE_MEDIA: MediaDef[] = [
  { field: 'photo_media_id', label: 'Foto profil (polaroid)' },
  { field: 'hero_media_id', label: 'Hero image', help: 'Opsional — jika kosong, foto profil dipakai di Hero.' },
  { field: 'about_photo_media_id', label: 'Foto About', help: 'Opsional — jika kosong, foto profil dipakai.' },
  { field: 'cv_media_id', label: 'CV (PDF)', kind: 'pdf', help: 'Tombol Download CV di website muncul otomatis setelah CV diunggah.' },
];

export const SETTINGS_FIELDS: FieldDef[] = [
  { name: 'site_title', label: 'Judul website (SEO)', type: 'text', required: true, max: 120 },
  { name: 'site_description', label: 'Deskripsi website (SEO)', type: 'textarea', max: 300, rows: 3 },
  { name: 'site_keywords', label: 'Keywords (SEO)', type: 'text', max: 300, help: 'Pisahkan dengan koma.' },
  { name: 'footer_text', label: 'Teks footer', type: 'text', max: 200 },
  { name: 'contact_intro', label: 'Teks pengantar kontak', type: 'textarea', max: 600, rows: 3 },
  { name: 'availability_text', label: 'Teks ketersediaan', type: 'text', max: 80, half: true, placeholder: 'Open to opportunities' },
  { name: 'show_availability', label: 'Tampilkan status ketersediaan di Hero', type: 'checkbox', half: true },
];
export const SETTINGS_MEDIA: MediaDef[] = [{ field: 'og_image_media_id', label: 'Gambar pratinjau link (Open Graph)', help: 'Muncul saat link website dibagikan. Jika kosong, foto profil dipakai.' }];
