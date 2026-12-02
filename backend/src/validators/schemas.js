import { z } from 'zod';
import { str, optStr, optUrl, email, optEmail, optDate, optInt, optDecimal, sortOrder, bool, oneOf, isHttpUrl, clean } from './common.js';

export const SKILL_CATEGORIES = ['languages', 'frontend', 'backend', 'database', 'tools'];
export const EXPERIENCE_TYPES = ['organization', 'committee', 'volunteer', 'work', 'other'];
export const SOCIAL_PLATFORMS = ['github', 'linkedin', 'email', 'instagram', 'website', 'other'];

export const skillSchema = z.object({
  name: str(60),
  category: oneOf(SKILL_CATEGORIES),
  icon: optStr(40),
  sort_order: sortOrder(),
  is_visible: bool(),
});

const slug = z
  .preprocess(
    (v) => {
      const c = clean(v);
      return c === '' ? null : c;
    },
    z
      .string()
      .max(140)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug hanya huruf kecil, angka, dan tanda hubung')
      .nullable(),
  )
  .optional();

export const projectSchema = z.object({
  title: str(120),
  slug,
  category: optStr(80),
  summary: optStr(300),
  description: optStr(5000),
  tech_stack: optStr(500),
  features: optStr(3000),
  github_url: optUrl(),
  demo_url: optUrl(),
  sort_order: sortOrder(),
  is_featured: bool(),
  is_published: bool(),
});

export const certificateSchema = z.object({
  title: str(160),
  issuer: optStr(160),
  issue_date: optDate(),
  credential_id: optStr(120),
  credential_url: optUrl(),
  description: optStr(1000),
  sort_order: sortOrder(),
  is_visible: bool(),
});

export const educationSchema = z.object({
  institution: str(160),
  degree: optStr(60),
  major: optStr(120),
  start_year: optInt(1950, 2100),
  end_year: optInt(1950, 2100),
  graduation_date: optDate(),
  gpa: optDecimal(0, 10),
  gpa_scale: optDecimal(0, 10),
  description: optStr(3000),
  sort_order: sortOrder(),
  is_visible: bool(),
});

export const experienceSchema = z.object({
  organization: str(160),
  position: str(160),
  type: oneOf(EXPERIENCE_TYPES).optional(),
  period: optStr(100),
  description: optStr(3000),
  sort_order: sortOrder(),
  is_visible: bool(),
});

const socialUrl = z.preprocess(
  clean,
  z
    .string({ required_error: 'Wajib diisi' })
    .min(1, 'Wajib diisi')
    .max(500, 'Maksimal 500 karakter')
    .refine((v) => isHttpUrl(v) || /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(v), 'Gunakan URL http(s):// atau mailto:alamat@email.com'),
);

export const socialLinkSchema = z.object({
  platform: oneOf(SOCIAL_PLATFORMS),
  label: str(60),
  url: socialUrl,
  sort_order: sortOrder(),
  is_visible: bool(),
});

export const profileSchema = z.object({
  full_name: str(120),
  headline: str(160),
  short_bio: optStr(600),
  about: optStr(6000),
  interests: optStr(1000),
  location: optStr(120),
  email: optEmail(),
  phone: optStr(30),
});

export const settingsSchema = z.object({
  site_title: str(120),
  site_description: optStr(300),
  site_keywords: optStr(300),
  footer_text: optStr(200),
  contact_intro: optStr(600),
  availability_text: optStr(80),
  show_availability: bool(),
});

export const contactSchema = z.object({
  name: str(100),
  email: email(),
  subject: optStr(150),
  message: str(3000, 10),
  // honeypot: bot mengisi field tersembunyi ini
  website: z.string().max(200).optional(),
});

export const loginSchema = z.object({
  username: str(60),
  password: z.string({ required_error: 'Password wajib diisi' }).min(1, 'Password wajib diisi').max(128),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Password saat ini wajib diisi').max(128),
  new_password: z.string().min(1, 'Password baru wajib diisi').max(128),
});

export const projectImageSchema = z.object({
  caption: optStr(200),
  sort_order: sortOrder(),
});

export const messageUpdateSchema = z.object({ is_read: bool() });
