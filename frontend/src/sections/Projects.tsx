import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiExternalLink, FiGithub } from 'react-icons/fi';
import type { Project } from '../api/types';
import { mediaUrl } from '../api/client';
import { MediaImage } from '../components/Polaroid';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { EmptyState } from '../components/States';
import { HeartSticker } from '../components/Decor';

type CSSVars = CSSProperties & Record<`--${string}`, string | number>;
const TILTS = [-2.2, 1.6, -1.2, 2.4, -1.8, 1.2];

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const shown = project.tech_stack.slice(0, 4);
  const extra = project.tech_stack.length - shown.length;
  const tilt = TILTS[index % TILTS.length];

  return (
    <article className="project" style={{ '--tilt': `${tilt}deg` } as CSSVars}>
      <span className={`tape ${index % 2 ? 'tape--blue' : ''}`} aria-hidden="true" />
      <Link to={`/projects/${project.slug}`} className="project__cover" aria-label={`Lihat detail ${project.title}`}>
        <MediaImage src={mediaUrl(project.cover_media_id)} alt={`Cover project ${project.title}`} />
        {project.is_featured && (
          <span className="project__featured">
            <HeartSticker size={30} animate="none" style={{ position: 'static' }} /> featured
          </span>
        )}
      </Link>
      <div className="project__body">
        {project.category && <span className="chip chip--blue">{project.category}</span>}
        <h3 className="project__title">{project.title}</h3>
        {project.summary && <p className="project__summary">{project.summary}</p>}
        {shown.length > 0 && (
          <ul className="project__tech" aria-label="Teknologi">
            {shown.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
            {extra > 0 && <li className="chip chip--blue">+{extra}</li>}
          </ul>
        )}
        <div className="project__actions">
          <Link className="btn btn--sm" to={`/projects/${project.slug}`}>
            Lihat Detail <FiArrowUpRight aria-hidden="true" />
          </Link>
          {project.github_url && (
            <a className="btn btn--ghost btn--sm btn--icon" href={project.github_url} target="_blank" rel="noopener noreferrer" aria-label={`GitHub ${project.title}`} title="GitHub">
              <FiGithub />
            </a>
          )}
          {project.demo_url && (
            <a className="btn btn--blue btn--sm btn--icon" href={project.demo_url} target="_blank" rel="noopener noreferrer" aria-label={`Live demo ${project.title}`} title="Live Demo">
              <FiExternalLink />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects({ projects }: { projects: Project[] }) {
  const categories = useMemo(() => Array.from(new Set(projects.map((p) => p.category).filter((c): c is string => Boolean(c)))), [projects]);
  const [filter, setFilter] = useState<string>('all');
  const visible = filter === 'all' ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" className="section section--stripes" aria-labelledby="projects-title">
      <div className="container">
        <SectionHead eyebrow="my scrapbook" title={<>Project <em>pilihan</em></>} subtitle="Beberapa karya yang pernah saya bangun — klik kartu untuk melihat detailnya." id="projects-title" />

        {categories.length > 1 && (
          <div className="filters" role="group" aria-label="Filter kategori project">
            {['all', ...categories].map((c) => (
              <button key={c} type="button" className={`filter ${filter === c ? 'is-active' : ''}`} aria-pressed={filter === c} onClick={() => setFilter(c)}>
                {c === 'all' ? 'Semua' : c}
              </button>
            ))}
          </div>
        )}

        {projects.length === 0 ? (
          <EmptyState title="Project akan segera hadir" text="Karya-karya terbaru sedang disiapkan." />
        ) : (
          <div className="project-grid">
            {visible.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 80}>
                <ProjectCard project={p} index={i} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
