import type { Skill } from '../api/types';
import { SkillIcon } from '../lib/icons';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { EmptyState } from '../components/States';
import { SparkleSticker } from '../components/Decor';

export const SKILL_GROUPS: { key: string; title: string; note: string }[] = [
  { key: 'languages', title: 'Programming Languages', note: 'bahasa yang saya pakai' },
  { key: 'frontend', title: 'Frontend Development', note: 'sisi yang terlihat' },
  { key: 'backend', title: 'Backend Development', note: 'di balik layar' },
  { key: 'database', title: 'Database', note: 'tempat data tinggal' },
  { key: 'tools', title: 'Tools & Technologies', note: 'alat bantu' },
];

export function Skills({ skills }: { skills: Skill[] }) {
  const groups = SKILL_GROUPS.map((g) => ({ ...g, items: skills.filter((s) => s.category === g.key) })).filter((g) => g.items.length > 0);

  return (
    <section id="skills" className="section section--stripes" aria-labelledby="skills-title">
      <div className="container">
        <SectionHead eyebrow="my toolkit" title={<>Skills & <em>teknologi</em></>} subtitle="Kemampuan yang saya pelajari dan gunakan dalam membangun project." id="skills-title" />
        {groups.length === 0 ? (
          <EmptyState title="Skill akan segera ditambahkan" text="Daftar kemampuan sedang disiapkan." />
        ) : (
          <div className="skill-grid">
            {groups.map((g, i) => (
              <Reveal key={g.key} className={`skill-card ${i % 2 ? 'skill-card--blue' : ''}`} delay={i * 70}>
                <span className={`tape ${i % 2 ? 'tape--blue' : ''}`} aria-hidden="true" />
                <h3 className="skill-card__title">{g.title}</h3>
                <p className="skill-card__note hand">{g.note}</p>
                <ul className="skill-card__list">
                  {g.items.map((s) => (
                    <li key={s.id} className="skill">
                      <span className="skill__icon">
                        <SkillIcon name={s.icon} />
                      </span>
                      <span>{s.name}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        )}
        <SparkleSticker className="skills__spark" size={44} />
      </div>
    </section>
  );
}
