import { FiBookOpen } from 'react-icons/fi';
import type { Education as Edu } from '../api/types';
import { formatDate, formatGpa } from '../lib/format';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { EmptyState } from '../components/States';

function years(e: Edu) {
  if (e.start_year && e.end_year) return `${e.start_year} – ${e.end_year}`;
  if (e.end_year) return `Lulus ${e.end_year}`;
  if (e.start_year) return `${e.start_year} – sekarang`;
  return '';
}

export function Education({ education }: { education: Edu[] }) {
  return (
    <section id="education" className="section section--stripes" aria-labelledby="edu-title">
      <div className="container container--narrow">
        <SectionHead eyebrow="school days" title={<>Riwayat <em>pendidikan</em></>} id="edu-title" />
        {education.length === 0 ? (
          <EmptyState title="Belum ada data pendidikan" icon={<FiBookOpen />} />
        ) : (
          <div className="edu-list">
            {education.map((e, i) => (
              <Reveal key={e.id} delay={i * 80}>
                <article className="edu paper paper--pink stitched">
                  <div className="edu__icon" aria-hidden="true">
                    <FiBookOpen />
                  </div>
                  <div className="edu__body">
                    <h3>{e.institution}</h3>
                    <p className="edu__major">{[e.degree, e.major].filter(Boolean).join(' · ')}</p>
                    <ul className="edu__meta">
                      {years(e) && <li className="chip chip--blue">{years(e)}</li>}
                      {e.gpa !== null && (
                        <li className="chip">
                          IPK {formatGpa(e.gpa)}
                          {e.gpa_scale ? ` / ${formatGpa(e.gpa_scale)}` : ''}
                        </li>
                      )}
                      {e.graduation_date && <li className="chip chip--blue">Lulus {formatDate(e.graduation_date)}</li>}
                    </ul>
                    {e.description && <p className="edu__desc">{e.description}</p>}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
