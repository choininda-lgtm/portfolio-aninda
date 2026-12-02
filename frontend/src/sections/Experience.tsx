import { FiUsers } from 'react-icons/fi';
import type { Experience as Exp } from '../api/types';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { EmptyState } from '../components/States';

const TYPE_LABEL: Record<string, string> = {
  organization: 'Organisasi',
  committee: 'Kepanitiaan',
  volunteer: 'Volunteer',
  work: 'Pekerjaan',
  other: 'Kegiatan',
};

export function Experience({ experiences }: { experiences: Exp[] }) {
  return (
    <section id="experience" className="section" aria-labelledby="exp-title">
      <div className="container container--narrow">
        <SectionHead eyebrow="beyond the code" title={<>Pengalaman & <em>organisasi</em></>} id="exp-title" />
        {experiences.length === 0 ? (
          <EmptyState title="Belum ada pengalaman" icon={<FiUsers />} />
        ) : (
          <ol className="timeline">
            {experiences.map((x, i) => (
              <Reveal as="li" key={x.id} className="timeline__item" delay={i * 70}>
                <span className="timeline__dot" aria-hidden="true" />
                <div className="timeline__card paper">
                  <span className="chip chip--blue">{TYPE_LABEL[x.type] ?? 'Kegiatan'}</span>
                  <h3>{x.organization}</h3>
                  <p className="timeline__role">{x.position}</p>
                  {x.period && <p className="timeline__period hand">{x.period}</p>}
                  {x.description.length > 0 && (
                    <ul className="timeline__list">
                      {x.description.map((d, j) => (
                        <li key={j}>{d}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
