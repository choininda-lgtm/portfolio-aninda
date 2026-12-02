import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FiAward, FiBookOpen, FiBriefcase, FiCode, FiExternalLink, FiFolder, FiGrid, FiKey, FiLink, FiLogOut, FiMenu, FiMessageSquare, FiSettings, FiUser, FiX } from 'react-icons/fi';
import { api, useAsync } from '../api/client';
import { useAuth } from './auth';

const NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: <FiGrid /> },
  { to: '/admin/profile', label: 'Profile', icon: <FiUser /> },
  { to: '/admin/skills', label: 'Skills', icon: <FiCode /> },
  { to: '/admin/projects', label: 'Projects', icon: <FiFolder /> },
  { to: '/admin/certificates', label: 'Certificates', icon: <FiAward /> },
  { to: '/admin/education', label: 'Education', icon: <FiBookOpen /> },
  { to: '/admin/experiences', label: 'Experience', icon: <FiBriefcase /> },
  { to: '/admin/social-links', label: 'Social Links', icon: <FiLink /> },
  { to: '/admin/messages', label: 'Pesan', icon: <FiMessageSquare />, badge: true },
  { to: '/admin/settings', label: 'Site Settings', icon: <FiSettings /> },
  { to: '/admin/account', label: 'Akun', icon: <FiKey /> },
];

export default function AdminLayout() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { data: stats } = useAsync<{ unread_messages: number }>(() => api.get('/api/admin/stats'));

  async function onLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="admin">
      <a className="skip-link" href="#admin-main">Lompat ke konten</a>
      <header className="admin__bar">
        <button type="button" className="btn btn--ghost btn--icon" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="admin-side" aria-label="Menu">
          {open ? <FiX /> : <FiMenu />}
        </button>
        <span className="hand admin__brand">dashboard ♡</span>
      </header>

      <aside id="admin-side" className={`admin__side ${open ? 'is-open' : ''}`}>
        <div className="admin__logo hand">portfolio admin</div>
        <nav aria-label="Menu admin">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} className={({ isActive }) => (isActive ? 'is-active' : '')}>
              {n.icon}
              <span>{n.label}</span>
              {n.badge && stats && stats.unread_messages > 0 && <span className="badge badge--count">{stats.unread_messages}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="admin__foot">
          <a href="/" target="_blank" rel="noopener noreferrer"><FiExternalLink aria-hidden="true" /> Lihat website</a>
          <span className="admin__user">Masuk sebagai <strong>{username}</strong></span>
          <button type="button" className="btn btn--danger btn--sm" onClick={() => void onLogout()}>
            <FiLogOut aria-hidden="true" /> Logout
          </button>
        </div>
      </aside>

      {open && <button type="button" className="admin__scrim" aria-label="Tutup menu" onClick={() => setOpen(false)} />}

      <main id="admin-main" className="admin__main">
        <Outlet />
      </main>
    </div>
  );
}
