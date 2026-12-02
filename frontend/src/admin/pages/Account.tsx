import { useState, type FormEvent } from 'react';
import { api } from '../../api/client';
import { useFail, useToast } from '../components/Feedback';
import { useDocumentMeta } from '../../lib/meta';

export default function Account() {
  useDocumentMeta({ title: 'Akun — Admin', noindex: true });
  const toast = useToast();
  const fail = useFail();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr('');
    if (!cur || !next) return setErr('Semua kolom wajib diisi.');
    if (next !== confirm) return setErr('Konfirmasi password baru tidak sama.');
    if (next.length < 12) return setErr('Password baru minimal 12 karakter (huruf besar, kecil, angka, simbol).');
    setBusy(true);
    try {
      await api.post('/api/admin/account/password', { current_password: cur, new_password: next });
      toast.success('Password berhasil diganti');
      setCur('');
      setNext('');
      setConfirm('');
    } catch (error) {
      fail(error);
      setErr(error instanceof Error ? error.message : 'Gagal mengganti password');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>Akun admin</h1>
          <p>Ganti password. Sesi login di perangkat lain akan otomatis berakhir.</p>
        </div>
      </header>
      <form className="panel panel--narrow" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="a-cur">Password saat ini</label>
          <input id="a-cur" className="input" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="a-new">Password baru</label>
          <input id="a-new" className="input" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
          <span className="field__hint">Minimal 12 karakter, mengandung huruf besar, huruf kecil, angka, dan simbol.</span>
        </div>
        <div className="field">
          <label htmlFor="a-conf">Ulangi password baru</label>
          <input id="a-conf" className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {err && <p className="field__error" role="alert">{err}</p>}
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Ganti password'}</button>
      </form>
    </div>
  );
}
