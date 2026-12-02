import { Link } from 'react-router-dom';
import { FiAlertCircle, FiAward, FiCheckCircle, FiCode, FiFolder, FiMessageSquare } from 'react-icons/fi';
import { api, useAsync } from '../../api/client';
import { ErrorState, LoadingState } from '../../components/States';
import { useAuth } from '../auth';
import type { Row } from '../forms';
import { useDocumentMeta } from '../../lib/meta';

interface Stats {
  projects: number;
  skills: number;
  certificates: number;
  education: number;
  experiences: number;
  social_links: number;
  messages: number;
  unread_messages: number;
}
interface Overview {
  stats: Stats;
  profile: Row | null;
  socials: Row[];
  projects: Row[];
  certificates: Row[];
}

async function load(): Promise<Overview> {
  const [stats, profile, socials, projects, certificates] = await Promise.all([
    api.get<Stats>('/api/admin/stats'),
    api.get<Row | null>('/api/admin/profile'),
    api.get<Row[]>('/api/admin/social-links'),
    api.get<Row[]>('/api/admin/projects'),
    api.get<Row[]>('/api/admin/certificates'),
  ]);
  return { stats, profile, socials, projects, certificates };
}

export default function Dashboard() {
  useDocumentMeta({ title: 'Dashboard — Admin', noindex: true });
  const { username } = useAuth();
  const { data, loading, error, reload } = useAsync<Overview>(load);

  if (loading && !data) return <div className="page"><LoadingState /></div>;
  if (error || !data) return <div className="page"><ErrorState message={error ?? 'Gagal memuat'} onRetry={reload} /></div>;

  const { stats, profile, socials, projects, certificates } = data;
  const noCover = projects.filter((p) => !p.cover_media_id).length;
  const noCertImg = certificates.filter((c) => !c.image_media_id).length;
  const noCertDate = certificates.filter((c) => !c.issue_date).length;
  const visibleSocial = socials.filter((s) => s.is_visible).length;

  const checklist = [
    { ok: Boolean(profile), text: 'Profile sudah dibuat', to: '/admin/profile' },
    { ok: Boolean(profile?.photo_media_id), text: 'Foto profil diunggah', to: '/admin/profile' },
    { ok: Boolean(profile?.cv_media_id), text: 'CV (PDF) diunggah — tombol Download CV muncul otomatis', to: '/admin/profile' },
    { ok: Boolean(profile?.email), text: 'Email kontak diisi', to: '/admin/profile' },
    { ok: visibleSocial > 0, text: 'URL GitHub / LinkedIn diisi dan ditampilkan', to: '/admin/social-links' },
    { ok: projects.length > 0 && noCover === 0, text: noCover ? `${noCover} project belum punya cover image` : 'Semua project punya cover image', to: '/admin/projects' },
    { ok: projects.every((p) => p.github_url || p.demo_url), text: 'Link GitHub / Live Demo project diisi', to: '/admin/projects' },
    { ok: certificates.length > 0 && noCertImg === 0, text: noCertImg ? `${noCertImg} sertifikat belum punya foto` : 'Semua sertifikat punya foto', to: '/admin/certificates' },
    { ok: certificates.length > 0 && noCertDate === 0, text: noCertDate ? `${noCertDate} sertifikat belum punya tanggal penerbitan` : 'Tanggal penerbitan sertifikat terisi', to: '/admin/certificates' },
  ];
  const done = checklist.filter((c) => c.ok).length;

  const cards = [
    { label: 'Project', value: stats.projects, icon: <FiFolder />, to: '/admin/projects' },
    { label: 'Skill', value: stats.skills, icon: <FiCode />, to: '/admin/skills' },
    { label: 'Sertifikat', value: stats.certificates, icon: <FiAward />, to: '/admin/certificates' },
    { label: 'Pesan', value: stats.messages, note: stats.unread_messages ? `${stats.unread_messages} belum dibaca` : 'semua sudah dibaca', icon: <FiMessageSquare />, to: '/admin/messages' },
  ];

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>Halo, {username} ♡</h1>
          <p>Ringkasan portfolio kamu. Semua perubahan langsung tampil di website.</p>
        </div>
        <a className="btn btn--ghost" href="/" target="_blank" rel="noopener noreferrer">
          Lihat website
        </a>
      </header>

      <ul className="stats">
        {cards.map((c) => (
          <li key={c.label}>
            <Link to={c.to} className="stat">
              <span className="stat__icon">{c.icon}</span>
              <span className="stat__value">{c.value}</span>
              <span className="stat__label">{c.label}</span>
              {c.note && <span className="stat__note">{c.note}</span>}
            </Link>
          </li>
        ))}
      </ul>

      <section className="panel">
        <h2>
          Kelengkapan portfolio <span className="badge">{done}/{checklist.length}</span>
        </h2>
        <div className="progress" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={checklist.length} aria-label="Kelengkapan portfolio">
          <span style={{ width: `${(done / checklist.length) * 100}%` }} />
        </div>
        <ul className="checks">
          {checklist.map((c) => (
            <li key={c.text} className={c.ok ? 'is-ok' : ''}>
              {c.ok ? <FiCheckCircle aria-hidden="true" /> : <FiAlertCircle aria-hidden="true" />}
              <span>{c.text}</span>
              {!c.ok && <Link to={c.to}>Lengkapi</Link>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
