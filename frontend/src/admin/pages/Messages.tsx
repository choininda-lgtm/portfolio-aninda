import { useState } from 'react';
import { FiCheck, FiMail, FiTrash2 } from 'react-icons/fi';
import { api, useAsync } from '../../api/client';
import { EmptyState, ErrorState, LoadingState } from '../../components/States';
import { formatDateTime } from '../../lib/format';
import { useConfirm, useFail, useToast } from '../components/Feedback';
import { useDocumentMeta } from '../../lib/meta';

interface Msg {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function Messages() {
  useDocumentMeta({ title: 'Pesan — Admin', noindex: true });
  const toast = useToast();
  const fail = useFail();
  const confirm = useConfirm();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [open, setOpen] = useState<number | null>(null);
  const { data, loading, error, reload } = useAsync<Msg[]>(() => api.get<Msg[]>(`/api/admin/messages?filter=${filter}`), [filter]);

  async function setRead(m: Msg, is_read: boolean, silent = false) {
    try {
      await api.patch(`/api/admin/messages/${m.id}`, { is_read });
      if (!silent) toast.success(is_read ? 'Ditandai sudah dibaca' : 'Ditandai belum dibaca');
      reload();
    } catch (err) {
      fail(err);
    }
  }

  async function remove(m: Msg) {
    const yes = await confirm({ title: 'Hapus pesan?', message: `Pesan dari ${m.name} akan dihapus permanen.`, confirmLabel: 'Hapus', danger: true });
    if (!yes) return;
    try {
      await api.del(`/api/admin/messages/${m.id}`);
      toast.success('Pesan dihapus');
      reload();
    } catch (err) {
      fail(err, 'Gagal menghapus');
    }
  }

  const toggle = (m: Msg) => {
    const next = open === m.id ? null : m.id;
    setOpen(next);
    if (next && !m.is_read) void setRead(m, true, true);
  };

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>Pesan masuk</h1>
          <p>Dari formulir kontak di website.</p>
        </div>
        <div className="seg" role="group" aria-label="Filter pesan">
          <button type="button" className={filter === 'all' ? 'is-active' : ''} onClick={() => setFilter('all')}>Semua</button>
          <button type="button" className={filter === 'unread' ? 'is-active' : ''} onClick={() => setFilter('unread')}>Belum dibaca</button>
        </div>
      </header>

      {loading && !data ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data || data.length === 0 ? (
        <EmptyState title={filter === 'unread' ? 'Tidak ada pesan baru' : 'Belum ada pesan'} text="Pesan dari pengunjung akan muncul di sini." icon={<FiMail />} />
      ) : (
        <ul className="rows">
          {data.map((m) => (
            <li key={m.id} className={`msg ${m.is_read ? '' : 'is-unread'}`}>
              <button type="button" className="msg__head" onClick={() => toggle(m)} aria-expanded={open === m.id}>
                {!m.is_read && <span className="msg__dot" aria-label="Belum dibaca" />}
                <span className="msg__who">
                  <strong>{m.name}</strong> <span className="row-card__sub">{m.email}</span>
                </span>
                <span className="msg__subject">{m.subject || '(tanpa subjek)'}</span>
                <time className="row-card__sub">{formatDateTime(m.created_at)}</time>
              </button>
              {open === m.id && (
                <div className="msg__body">
                  <p>{m.message}</p>
                  <div className="row-card__actions">
                    <a className="btn btn--sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Pesan dari portfolio'}`)}`}>
                      <FiMail aria-hidden="true" /> Balas
                    </a>
                    <button type="button" className="btn btn--blue btn--sm" onClick={() => void setRead(m, !m.is_read)}>
                      <FiCheck aria-hidden="true" /> {m.is_read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}
                    </button>
                    <button type="button" className="btn btn--danger btn--sm" onClick={() => void remove(m)}>
                      <FiTrash2 aria-hidden="true" /> Hapus
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
