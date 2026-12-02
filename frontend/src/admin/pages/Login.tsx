import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FiLogIn } from 'react-icons/fi';
import { ApiError } from '../../api/client';
import { useAuth } from '../auth';
import { useDocumentMeta } from '../../lib/meta';
import { HeartSticker, StarSticker } from '../../components/Decor';

export default function Login() {
  useDocumentMeta({ title: 'Login Admin', noindex: true });
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (status === 'authed') return <Navigate to="/admin/dashboard" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(username.trim(), password);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from.startsWith('/admin') && from !== '/admin/login' ? from : '/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login gagal. Coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <form className="login__card paper paper--grid" onSubmit={onSubmit} noValidate>
        <span className="tape" aria-hidden="true" />
        <HeartSticker className="login__heart" size={54} style={{ '--r': '12deg' }} />
        <StarSticker className="login__star" size={40} />
        <p className="hand login__hello">admin area</p>
        <h1>Masuk ke dashboard</h1>
        <div className="field">
          <label htmlFor="l-user">Username</label>
          <input id="l-user" className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus maxLength={60} />
        </div>
        <div className="field">
          <label htmlFor="l-pass">Password</label>
          <input id="l-pass" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={128} />
        </div>
        {error && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn login__btn" disabled={busy}>
          <FiLogIn aria-hidden="true" /> {busy ? 'Memeriksa…' : 'Login'}
        </button>
      </form>
    </main>
  );
}
