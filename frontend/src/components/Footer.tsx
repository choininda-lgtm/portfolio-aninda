import { FiArrowUp } from 'react-icons/fi';
import { SocialIcon } from '../lib/icons';
import type { SocialLink } from '../api/types';

export function Footer({ text, name, links }: { text?: string | null; name: string; links: SocialLink[] }) {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__text">{text || `© ${new Date().getFullYear()} ${name}`}</p>
        <ul className="footer__links" aria-label="Social media">
          {links.map((l) => (
            <li key={l.id}>
              <a href={l.url} target={l.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" aria-label={l.label}>
                <SocialIcon platform={l.platform} />
              </a>
            </li>
          ))}
        </ul>
        <a className="footer__top" href="#home" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          Kembali ke atas <FiArrowUp aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
