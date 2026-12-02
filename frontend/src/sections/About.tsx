import type { Education, Experience, Profile } from '../api/types';
import { mediaUrl } from '../api/client';
import { formatGpa } from '../lib/format';
import { Polaroid } from '../components/Polaroid';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { ClipSticker, StarSticker } from '../components/Decor';
import { FiBookOpen, FiCompass, FiUsers, FiMapPin } from 'react-icons/fi';

export function About({ profile, education, experiences }: { profile: Profile; education: Education[]; experiences: Experience[] }) {
  const photo = mediaUrl(profile.about_photo_media_id ?? profile.photo_media_id);
  const paragraphs = (profile.about || profile.short_bio || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <SectionHead eyebrow="about me" title={<>Sedikit <em>tentang saya</em></>} id="about-title" />

        <div className="about">
          <Reveal className="about__photo">
            <Polaroid src={photo} alt={`Foto ${profile.full_name}`} caption="my little corner" tilt={-4} ratio="1 / 1" tape="blue" placeholder="foto tambahan" />
            <ClipSticker className="about__clip" size={30} style={{ '--r': '14deg' }} />
            <StarSticker className="about__star" size={44} />
          </Reveal>

          <Reveal className="about__body paper paper--grid" delay={80}>
            <span className="tape tape--dots" aria-hidden="true" />
            <div className="about__text">
              {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>Deskripsi tentang saya akan segera ditambahkan.</p>}
              {profile.location && (
                <p className="about__loc">
                  <FiMapPin aria-hidden="true" /> {profile.location}
                </p>
              )}
            </div>
          </Reveal>
        </div>

        <div className="notes">
          <Reveal className="note note--pink">
            <h3>
              <FiBookOpen aria-hidden="true" /> Pendidikan
            </h3>
            {education.length ? (
              <ul className="note__list">
                {education.map((e) => (
                  <li key={e.id}>
                    <strong>{e.institution}</strong>
                    <span>{[e.degree, e.major].filter(Boolean).join(' ')}</span>
                    {e.gpa !== null && (
                      <span>
                        IPK {formatGpa(e.gpa)}
                        {e.gpa_scale ? ` / ${formatGpa(e.gpa_scale)}` : ''}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="note__empty">Belum ada data pendidikan.</p>
            )}
          </Reveal>

          <Reveal className="note note--blue" delay={90}>
            <h3>
              <FiCompass aria-hidden="true" /> Minat di bidang IT
            </h3>
            {profile.interests.length ? (
              <ul className="note__chips">
                {profile.interests.map((i) => (
                  <li key={i} className="chip chip--blue">
                    {i}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="note__empty">Belum ada data minat.</p>
            )}
          </Reveal>

          <Reveal className="note note--pink" delay={180}>
            <h3>
              <FiUsers aria-hidden="true" /> Organisasi
            </h3>
            {experiences.length ? (
              <ul className="note__list">
                {experiences.map((x) => (
                  <li key={x.id}>
                    <strong>{x.organization}</strong>
                    <span>{x.position}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="note__empty">Belum ada pengalaman organisasi.</p>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
