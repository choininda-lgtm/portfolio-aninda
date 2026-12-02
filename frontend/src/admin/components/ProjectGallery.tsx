import { useRef, useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiImage, FiRefreshCw, FiTrash2, FiUpload } from 'react-icons/fi';
import { api, mediaUrl, useAsync } from '../../api/client';
import { checkFile, useBusy } from '../forms';
import { useConfirm, useFail, useToast } from './Feedback';
import { ErrorState, LoadingState } from '../../components/States';

interface Img {
  id: number;
  media_id: number;
  caption: string | null;
  sort_order: number;
}

/** Galeri gambar project: upload, ganti, hapus, urutkan, caption. Setiap aksi langsung tersimpan. */
export function ProjectGallery({ projectId }: { projectId: number }) {
  const toast = useToast();
  const fail = useFail();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useAsync<Img[]>(() => api.get<Img[]>(`/api/admin/projects/${projectId}/images`), [projectId]);
  const { busy, run } = useBusy();
  const addRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState('');
  const [pending, setPending] = useState<File | null>(null);
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const choose = (file?: File) => {
    if (!file) return;
    const problem = checkFile(file, 'image');
    if (problem) {
      setFileError(problem);
      return;
    }
    setFileError(null);
    if (pendingUrl) URL.revokeObjectURL(pendingUrl);
    setPending(file);
    setPendingUrl(URL.createObjectURL(file));
  };
  const clearPending = () => {
    if (pendingUrl) URL.revokeObjectURL(pendingUrl);
    setPending(null);
    setPendingUrl(null);
    setCaption('');
    if (addRef.current) addRef.current.value = '';
  };

  const upload = () =>
    run(async () => {
      if (!pending) return;
      try {
        await api.upload(`/api/admin/projects/${projectId}/images`, pending, caption.trim() ? { caption: caption.trim() } : undefined);
        toast.success('Gambar galeri diunggah');
        clearPending();
        reload();
      } catch (err) {
        fail(err, 'Upload gagal');
      }
    });

  const replace = (img: Img, file?: File) => {
    if (!file) return;
    const problem = checkFile(file, 'image');
    if (problem) return toast.error(problem);
    return run(async () => {
      try {
        await api.upload(`/api/admin/project-images/${img.id}/file`, file);
        toast.success('Gambar diganti');
        reload();
      } catch (err) {
        fail(err, 'Gagal mengganti gambar');
      }
    });
  };

  const saveCaption = (img: Img, value: string) => {
    if ((img.caption ?? '') === value.trim()) return;
    void run(async () => {
      try {
        await api.put(`/api/admin/project-images/${img.id}`, { caption: value });
        toast.success('Caption disimpan');
        reload();
      } catch (err) {
        fail(err, 'Gagal menyimpan caption');
      }
    });
  };

  const remove = async (img: Img) => {
    const yes = await confirm({ title: 'Hapus gambar?', message: 'Gambar ini akan dihapus permanen dari galeri project.', confirmLabel: 'Hapus', danger: true });
    if (!yes) return;
    await run(async () => {
      try {
        await api.del(`/api/admin/project-images/${img.id}`);
        toast.success('Gambar dihapus');
        reload();
      } catch (err) {
        fail(err, 'Gagal menghapus');
      }
    });
  };

  const move = (index: number, dir: -1 | 1) => {
    if (!data) return;
    const ids = data.map((i) => i.id);
    const target = index + dir;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    void run(async () => {
      try {
        await api.put(`/api/admin/projects/${projectId}/images/reorder`, { ids });
        reload();
      } catch (err) {
        fail(err, 'Gagal mengurutkan');
      }
    });
  };

  return (
    <section className="gallery-admin" aria-label="Galeri project">
      <h3>Galeri gambar</h3>
      <p className="field__hint">Gambar tambahan untuk halaman detail project (maks. 12 gambar, 2 MB per gambar). Perubahan di sini langsung tersimpan.</p>

      {loading && !data ? (
        <LoadingState label="Memuat galeri…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <ul className="gallery-admin__list">
          {(data ?? []).map((img, i) => (
            <li key={img.id} className="gallery-admin__item">
              <img src={mediaUrl(img.media_id) ?? ''} alt={img.caption || `Gambar ${i + 1}`} loading="lazy" />
              <input className="input" defaultValue={img.caption ?? ''} placeholder="Caption (opsional)" maxLength={200} aria-label={`Caption gambar ${i + 1}`} onBlur={(e) => saveCaption(img, e.target.value)} />
              <div className="gallery-admin__btns">
                <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="Geser ke kiri">
                  <FiArrowLeft />
                </button>
                <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={() => move(i, 1)} disabled={busy || i === (data?.length ?? 0) - 1} aria-label="Geser ke kanan">
                  <FiArrowRight />
                </button>
                <label className="btn btn--blue btn--icon btn--sm" title="Ganti gambar">
                  <FiRefreshCw aria-hidden="true" />
                  <span className="sr-only">Ganti gambar</span>
                  <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(e) => { void replace(img, e.target.files?.[0]); e.target.value = ''; }} />
                </label>
                <button type="button" className="btn btn--danger btn--icon btn--sm" onClick={() => void remove(img)} disabled={busy} aria-label="Hapus gambar">
                  <FiTrash2 />
                </button>
              </div>
            </li>
          ))}
          {data?.length === 0 && (
            <li className="gallery-admin__empty">
              <FiImage aria-hidden="true" /> Belum ada gambar galeri.
            </li>
          )}
        </ul>
      )}

      <div className="gallery-admin__add">
        <input ref={addRef} id={`gal-${projectId}`} type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(e) => choose(e.target.files?.[0])} />
        {pendingUrl ? (
          <div className="gallery-admin__pending">
            <img src={pendingUrl} alt="Pratinjau gambar baru" />
            <div>
              <input className="input" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption (opsional)" maxLength={200} aria-label="Caption gambar baru" />
              <div className="gallery-admin__btns" style={{ marginTop: '0.5rem' }}>
                <button type="button" className="btn btn--sm" onClick={() => void upload()} disabled={busy}>
                  <FiUpload aria-hidden="true" /> {busy ? 'Mengunggah…' : 'Unggah gambar'}
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={clearPending} disabled={busy}>
                  Batal
                </button>
              </div>
            </div>
          </div>
        ) : (
          <label htmlFor={`gal-${projectId}`} className="btn btn--blue btn--sm">
            <FiUpload aria-hidden="true" /> Tambah gambar galeri
          </label>
        )}
        {fileError && (
          <p className="field__error" role="alert">
            {fileError}
          </p>
        )}
      </div>
    </section>
  );
}
