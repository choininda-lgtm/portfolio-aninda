import {
  skillSchema,
  projectSchema,
  certificateSchema,
  educationSchema,
  experienceSchema,
  socialLinkSchema,
  profileSchema,
  settingsSchema,
} from '../validators/schemas.js';

/**
 * Registry resource CRUD. Nama tabel & kolom di sini adalah whitelist: hanya kolom yang
 * tercantum di `columns` yang boleh ditulis, sehingga input pengguna tidak pernah
 * menentukan nama tabel/kolom SQL.
 */
export const RESOURCES = {
  skills: {
    path: 'skills',
    table: 'skills',
    label: 'Skill',
    schema: skillSchema,
    columns: ['name', 'category', 'icon', 'sort_order', 'is_visible'],
    bool: ['is_visible'],
    orderBy: 'category ASC, sort_order ASC, id ASC',
    media: {},
  },
  projects: {
    path: 'projects',
    table: 'projects',
    label: 'Project',
    schema: projectSchema,
    columns: ['title', 'slug', 'category', 'summary', 'description', 'tech_stack', 'features', 'github_url', 'demo_url', 'sort_order', 'is_featured', 'is_published'],
    bool: ['is_featured', 'is_published'],
    orderBy: 'sort_order ASC, id ASC',
    media: { cover_media_id: 'image' },
    hasSlug: true,
    slugSource: 'title',
  },
  certificates: {
    path: 'certificates',
    table: 'certificates',
    label: 'Sertifikat',
    schema: certificateSchema,
    columns: ['title', 'issuer', 'issue_date', 'credential_id', 'credential_url', 'description', 'sort_order', 'is_visible'],
    bool: ['is_visible'],
    orderBy: 'sort_order ASC, id ASC',
    media: { image_media_id: 'image' },
  },
  education: {
    path: 'education',
    table: 'education',
    label: 'Pendidikan',
    schema: educationSchema,
    columns: ['institution', 'degree', 'major', 'start_year', 'end_year', 'graduation_date', 'gpa', 'gpa_scale', 'description', 'sort_order', 'is_visible'],
    bool: ['is_visible'],
    numeric: ['gpa', 'gpa_scale'],
    orderBy: 'sort_order ASC, id ASC',
    media: {},
  },
  experiences: {
    path: 'experiences',
    table: 'experiences',
    label: 'Pengalaman',
    schema: experienceSchema,
    columns: ['organization', 'position', 'type', 'period', 'description', 'sort_order', 'is_visible'],
    bool: ['is_visible'],
    orderBy: 'sort_order ASC, id ASC',
    media: {},
  },
  'social-links': {
    path: 'social-links',
    table: 'social_links',
    label: 'Social link',
    schema: socialLinkSchema,
    columns: ['platform', 'label', 'url', 'sort_order', 'is_visible'],
    bool: ['is_visible'],
    orderBy: 'sort_order ASC, id ASC',
    media: {},
  },
};

/** Resource satu-baris (singleton). */
export const SINGLETONS = {
  profile: {
    path: 'profile',
    table: 'profile',
    label: 'Profile',
    schema: profileSchema,
    columns: ['full_name', 'headline', 'short_bio', 'about', 'interests', 'location', 'email', 'phone'],
    media: {
      photo_media_id: 'image',
      about_photo_media_id: 'image',
      hero_media_id: 'image',
      cv_media_id: 'pdf',
    },
  },
  settings: {
    path: 'settings',
    table: 'site_settings',
    label: 'Pengaturan website',
    schema: settingsSchema,
    columns: ['site_title', 'site_description', 'site_keywords', 'footer_text', 'contact_intro', 'availability_text', 'show_availability'],
    bool: ['show_availability'],
    fixedId: 1,
    media: { og_image_media_id: 'image' },
  },
};

export function serializeRow(row, cfg) {
  if (!row) return row;
  const out = { ...row };
  for (const key of cfg.bool || []) if (key in out) out[key] = Boolean(out[key]);
  for (const key of cfg.numeric || []) if (out[key] !== null && out[key] !== undefined) out[key] = Number(out[key]);
  return out;
}
