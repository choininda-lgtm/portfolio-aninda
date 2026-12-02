import { useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCheck, FiExternalLink, FiGithub } from 'react-icons/fi';
import { api, mediaUrl, useAsync } from '../api/client';
import type { ProjectDetail as Detail } from '../api/types';
import { usePortfolio } from '../lib/portfolio';
import { useDocumentMeta } from '../lib/meta';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Polaroid, MediaImage } from '../components/Polaroid';
import { Lightbox } from '../components/Lightbox';
import { ErrorState } from '../components/States';
import { PageShell } from '../components/PageShell';
import { SparkleSticker, StarSticker } from '../components/Decor';

type CSSVars = CSSProperties & Record<`--${string}`, string | number>;

export default function ProjectDetail() {
  const { slug = '' } = useParams();
  const { data: site } = usePortfolio();
  const { data: project, loading, error, reload } = useAsync<Detail>(() => api.get<Detail>(`/api/public/projects/${encodeURIComponent(slug)}`), [slug]);
  const [open, setOpen] = useState<{ src: string; alt: string } | null>(null);

  useDocumentMeta({
    title: project ? `${project.title} — ${site?.profile?.full_name ?? 'Portfolio'}` : undefined,
    description: project?.summary ?? undefined,
    image: mediaUrl(project?.cover_media_id ?? null),
  });

  const brand = site?.profile?.full_name.split(' ')[0] ?? 'Portfolio';
  const notFound = error && /tidak ditemukan/i.test(error);

  return (
    <>
      <Navbar brand={brand} />
      {loading ? (
        <PageShell loading />
      ) : error || !project ? (
        <PageShell>
          <div className="container section">
            <ErrorState message={notFound ? 'Project ini tidak ditemukan atau belum dipublikasikan.' : error ?? 'Gagal memuat project.'} onRetry={notFound ? undefined : reload} />
            <p style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <Link className="btn btn--ghost" to="/#projects">
                <FiArrowLeft aria-hidden="true" /> Kembali ke daftar project
              </Link>
            </p>
          </div>
        </PageShell>
      ) : (
        <main className="detail">
          <div className="container">
            <Link className="detail__back" to="/#projects">
              <FiArrowLeft aria-hidden="true" /> Semua project
            </Link>

            <div className="detail__top">
              <div className="detail__cover">
                <Polaroid src={mediaUrl(project.cover_media_id)} alt={`Cover ${project.title}`} caption={project.category ?? undefined} tilt={-2} ratio="4 / 3" tape="blue" placeholder="cover belum diunggah" priority />
                <StarSticker className="detail__star" size={44} />
              </div>

              <div className="detail__intro paper paper--grid">
                <span className="tape tape--dots" aria-hidden="true" />
                {project.category && <span className="chip chip--blue">{project.category}</span>}
                <h1>{project.title}</h1>
                {project.summary && <p className="detail__summary">{project.summary}</p>}
                <div className="detail__actions">
                  {project.github_url && (
                    <a className="btn" href={project.github_url} target="_blank" rel="noopener noreferrer">
                      <FiGithub aria-hidden="true" /> GitHub
                    </a>
                  )}
                  {project.demo_url && (
                    <a className="btn btn--blue" href={project.demo_url} target="_blank" rel="noopener noreferrer">
                      <FiExternalLink aria-hidden="true" /> Live Demo
                    </a>
                  )}
                  {!project.github_url && !project.demo_url && <span className="chip chip--hand">link segera hadir</span>}
                </div>
              </div>
            </div>

            <div className="detail__grid">
              <section className="paper detail__card" aria-labelledby="d-about">
                <h2 id="d-about">Tentang project</h2>
                {project.description ? project.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>) : <p>Deskripsi belum ditambahkan.</p>}
              </section>

              <aside className="detail__side">
                <section className="paper paper--pink detail__card" aria-labelledby="d-tech">
                  <h2 id="d-tech">Teknologi</h2>
                  {project.tech_stack.length ? (
                    <ul className="project__tech">
                      {project.tech_stack.map((t) => (
                        <li key={t} className="chip">{t}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>—</p>
                  )}
                </section>
                <section className="paper detail__card" aria-labelledby="d-feat">
                  <h2 id="d-feat">Fitur utama</h2>
                  {project.features.length ? (
                    <ul className="checklist">
                      {project.features.map((f, i) => (
                        <li key={i}>
                          <FiCheck aria-hidden="true" /> {f}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>—</p>
                  )}
                </section>
              </aside>
            </div>

            {project.images.length > 0 && (
              <section className="detail__gallery" aria-labelledby="d-gal">
                <h2 id="d-gal">Galeri</h2>
                <ul className="gallery">
                  {project.images.map((img, i) => {
                    const src = mediaUrl(img.media_id);
                    return (
                      <li key={img.id} style={{ '--tilt': `${i % 2 ? 1.5 : -1.5}deg` } as CSSVars}>
                        <button type="button" className="gallery__item" onClick={() => src && setOpen({ src, alt: img.caption || `${project.title} — gambar ${i + 1}` })} aria-label={`Perbesar gambar ${i + 1}`}>
                          <MediaImage src={src} alt={img.caption || `${project.title} — gambar ${i + 1}`} />
                          {img.caption && <span className="gallery__cap">{img.caption}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <SparkleSticker className="detail__spark" size={40} />
              </section>
            )}
          </div>
        </main>
      )}
      <Footer text={site?.settings?.footer_text} name={site?.profile?.full_name ?? ''} links={site?.social_links ?? []} />
      {open && <Lightbox src={open.src} alt={open.alt} onClose={() => setOpen(null)} />}
    </>
  );
}

