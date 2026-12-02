import { FiArrowRight, FiDownload, FiMail } from 'react-icons/fi';
import type { Profile, SiteSettings, SocialLink } from '../api/types';
import { cvUrl, mediaUrl } from '../api/client';
import { SocialIcon } from '../lib/icons';
import { Polaroid } from '../components/Polaroid';
import { BowSticker, FlowerSticker, HeartSticker, SparkleSticker, StarSticker } from '../components/Decor';

export function Hero({ profile, settings, links }: { profile: Profile; settings: SiteSettings | null; links: SocialLink[] }) {
  const photo = mediaUrl(profile.hero_media_id ?? profile.photo_media_id);
  const showAvailability = settings?.show_availability && settings.availability_text;
  const firstName = profile.full_name.split(' ')[0];

  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__text">
          <span className="chip chip--hand hero__hello">hello, I'm ✿</span>
          <h1 id="hero-title" className="hero__name">
            <span className="hero__name-mark">{profile.full_name}</span>
          </h1>
          <p className="hero__headline">{profile.headline}</p>
          {profile.short_bio && <p className="hero__bio">{profile.short_bio}</p>}

          {showAvailability && (
            <p className="hero__status">
              <span className="dot" aria-hidden="true" /> {settings?.availability_text}
            </p>
          )}

          <div className="hero__actions">
            <a className="btn" href="#projects">
              View My Projects <FiArrowRight aria-hidden="true" />
            </a>
            {profile.has_cv && (
              <a className="btn btn--ghost" href={cvUrl()} download>
                <FiDownload aria-hidden="true" /> Download CV
              </a>
            )}
            <a className="btn btn--blue" href="#contact">
              <FiMail aria-hidden="true" /> Contact Me
            </a>
          </div>

          {links.length > 0 && (
            <ul className="hero__social" aria-label="Social media">
              {links.map((l) => (
                <li key={l.id}>
                  <a href={l.url} target={l.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" aria-label={l.label} title={l.label}>
                    <SocialIcon platform={l.platform} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="hero__photo">
          <div className="hero__blob" aria-hidden="true" />
          <Polaroid src={photo} alt={`Foto ${profile.full_name}`} caption={`${firstName} ♡`} tilt={4} ratio="4 / 5" tape="pink" placeholder="foto profil" priority />
          <HeartSticker className="hero__s1" size={58} style={{ '--r': '-12deg' }} />
          <StarSticker className="hero__s2" size={46} style={{ '--r': '10deg' }} />
          <BowSticker className="hero__s3" size={92} style={{ '--r': '-8deg' }} />
          <SparkleSticker className="hero__s4" size={40} />
          <FlowerSticker className="hero__s5" size={60} />
        </div>
      </div>
    </section>
  );
}
