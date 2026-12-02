import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';
import { HeartSticker } from './Decor';

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'education', label: 'Education' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ brand }: { brand: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const onHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Tandai section yang sedang terlihat
  useEffect(() => {
    if (!onHome || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.2, 0.5] },
    );
    LINKS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [onHome]);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" aria-label={`${brand} — beranda`}>
          <HeartSticker size={26} animate="none" className="navbar__heart" style={{ position: 'static' }} />
          <span className="hand">{brand}</span>
        </Link>

        <button type="button" className="navbar__toggle btn btn--ghost btn--icon" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Tutup menu' : 'Buka menu'}>
          {open ? <FiX /> : <FiMenu />}
        </button>

        <nav id="main-nav" className={`navbar__nav ${open ? 'is-open' : ''}`} aria-label="Navigasi utama">
          {LINKS.map((l) => (
            <Link key={l.id} to={`/#${l.id}`} className={onHome && active === l.id ? 'is-active' : ''} aria-current={onHome && active === l.id ? 'true' : undefined} onClick={(e) => {
              if (onHome) {
                e.preventDefault();
                document.getElementById(l.id)?.scrollIntoView({ behavior: 'smooth' });
                history.replaceState(null, '', `/#${l.id}`);
                setOpen(false);
              }
            }}>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
