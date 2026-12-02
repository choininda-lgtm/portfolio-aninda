import { query } from '../config/db.js';
import { HttpError, asyncHandler, ok } from '../utils/http.js';
import { slugify, splitCsv, splitLines } from '../utils/slug.js';
import { contactSchema } from '../validators/schemas.js';

const bool = (v) => Boolean(v);

function projectOut(p) {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    category: p.category,
    summary: p.summary,
    description: p.description,
    tech_stack: splitCsv(p.tech_stack),
    features: splitLines(p.features),
    github_url: p.github_url,
    demo_url: p.demo_url,
    cover_media_id: p.cover_media_id,
    is_featured: bool(p.is_featured),
  };
}

/** Satu request berisi seluruh konten halaman publik (hanya data yang boleh tampil). */
export const getPortfolio = asyncHandler(async (req, res) => {
  const [profileRows, settingsRows, social, skills, projects, certificates, education, experiences] = await Promise.all([
    query('SELECT full_name, headline, short_bio, about, interests, location, email, phone, photo_media_id, about_photo_media_id, hero_media_id, cv_media_id FROM profile ORDER BY id ASC LIMIT 1'),
    query('SELECT site_title, site_description, site_keywords, footer_text, contact_intro, availability_text, show_availability, og_image_media_id FROM site_settings ORDER BY id ASC LIMIT 1'),
    query('SELECT id, platform, label, url FROM social_links WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
    query('SELECT id, name, category, icon FROM skills WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
    query('SELECT id, title, slug, category, summary, description, tech_stack, features, github_url, demo_url, cover_media_id, is_featured FROM projects WHERE is_published = 1 ORDER BY sort_order ASC, id ASC'),
    query('SELECT id, title, issuer, issue_date, credential_id, credential_url, description, image_media_id FROM certificates WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
    query('SELECT id, institution, degree, major, start_year, end_year, graduation_date, gpa, gpa_scale, description FROM education WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
    query('SELECT id, organization, position, type, period, description FROM experiences WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
  ]);

  const p = profileRows[0] || null;
  const s = settingsRows[0] || null;

  ok(res, {
    profile: p && {
      full_name: p.full_name,
      headline: p.headline,
      short_bio: p.short_bio,
      about: p.about,
      interests: splitLines(p.interests),
      location: p.location,
      email: p.email,
      phone: p.phone,
      photo_media_id: p.photo_media_id,
      about_photo_media_id: p.about_photo_media_id,
      hero_media_id: p.hero_media_id,
      has_cv: Boolean(p.cv_media_id),
    },
    settings: s && { ...s, show_availability: bool(s.show_availability) },
    social_links: social,
    skills,
    projects: projects.map(projectOut),
    certificates,
    education: education.map((e) => ({
      ...e,
      gpa: e.gpa === null ? null : Number(e.gpa),
      gpa_scale: e.gpa_scale === null ? null : Number(e.gpa_scale),
    })),
    experiences: experiences.map((x) => ({ ...x, description: splitLines(x.description) })),
  });
});

export const getProject = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || '').slice(0, 140);
  const rows = await query(
    'SELECT id, title, slug, category, summary, description, tech_stack, features, github_url, demo_url, cover_media_id, is_featured FROM projects WHERE slug = ? AND is_published = 1 LIMIT 1',
    [slug],
  );
  if (!rows[0]) throw new HttpError(404, 'Project tidak ditemukan');
  const images = await query('SELECT id, media_id, caption FROM project_images WHERE project_id = ? ORDER BY sort_order ASC, id ASC', [rows[0].id]);
  ok(res, { ...projectOut(rows[0]), images });
});

/** Unduh CV (PDF) yang diunggah lewat dashboard. */
export const downloadCv = asyncHandler(async (req, res) => {
  const rows = await query('SELECT m.data, m.size_bytes, p.full_name FROM profile p JOIN media m ON m.id = p.cv_media_id ORDER BY p.id ASC LIMIT 1');
  if (!rows[0]) throw new HttpError(404, 'CV belum tersedia');
  const name = `CV-${slugify(rows[0].full_name)}.pdf`;
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Length': String(rows[0].size_bytes),
    'Content-Disposition': `attachment; filename="${name}"`,
    'Cache-Control': 'public, max-age=300',
    'Cross-Origin-Resource-Policy': 'cross-origin',
  });
  res.end(rows[0].data);
});

export const sendContact = asyncHandler(async (req, res) => {
  const data = contactSchema.parse(req.body);
  // Honeypot terisi → kemungkinan bot. Pura-pura sukses, tidak disimpan.
  if (data.website && data.website.trim() !== '') {
    return ok(res, null, { status: 201, message: 'Pesan terkirim' });
  }
  await query('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)', [data.name, data.email, data.subject ?? null, data.message]);
  return ok(res, null, { status: 201, message: 'Terima kasih! Pesanmu sudah terkirim.' });
});
