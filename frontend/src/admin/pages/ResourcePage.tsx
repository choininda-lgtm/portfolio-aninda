import { useMemo, useState } from 'react';
import { FiArrowDown, FiArrowUp, FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import { api, mediaUrl, useAsync } from '../../api/client';
import { EmptyState, ErrorState, LoadingState } from '../../components/States';
import { useConfirm, useFail, useToast } from '../components/Feedback';
import { EntityForm } from '../components/EntityForm';
import { Modal } from '../components/Modal';
import type { ResourceConfig } from '../config';
import type { Row } from '../forms';
import { useDocumentMeta } from '../../lib/meta';

export default function ResourcePage({ cfg }: { cfg: ResourceConfig }) {
  useDocumentMeta({ title: `${cfg.plural} — Admin`, noindex: true });
  const toast = useToast();
  const fail = useFail();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useAsync<Row[]>(() => api.get<Row[]>(cfg.endpoint), [cfg.endpoint]);
  const [editing, setEditing] = useState<Row | null | 'new'>(null);
  const [busy, setBusy] = useState(false);

  const groups = useMemo(() => {
    const rows = data ?? [];
    if (!cfg.group) return [{ key: '', rows }];
    const map = new Map<string, Row[]>();
    rows.forEach((r) => {
      const k = cfg.group!(r);
      map.set(k, [...(map.get(k) ?? []), r]);
    });
    return [...map.entries()].map(([key, list]) => ({ key, rows: list }));
  }, [data, cfg]);

  async function remove(row: Row) {
    const yes = await confirm({ title: `Hapus ${cfg.singular.toLowerCase()}?`, message: `"${cfg.title(row)}" akan dihapus permanen beserta file gambarnya. Tindakan ini tidak bisa dibatalkan.`, confirmLabel: 'Hapus', danger: true });
    if (!yes) return;
    setBusy(true);
    try {
      await api.del(`${cfg.endpoint}/${row.id}`);
      toast.success(`${cfg.singular} dihapus`);
      reload();
    } catch (err) {
      fail(err, 'Gagal menghapus');
    } finally {
      setBusy(false);
    }
  }

  async function move(list: Row[], index: number, dir: -1 | 1) {
    const ids = list.map((r) => r.id);
    const t = index + dir;
    if (t < 0 || t >= ids.length) return;
    [ids[index], ids[t]] = [ids[t], ids[index]];
    setBusy(true);
    try {
      await api.put(`${cfg.endpoint}/reorder`, { ids });
      reload();
    } catch (err) {
      fail(err, 'Gagal mengubah urutan');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>{cfg.plural}</h1>
          <p>{data ? `${data.length} item` : ' '}</p>
        </div>
        <button type="button" className="btn" onClick={() => setEditing('new')}>
          <FiPlus aria-hidden="true" /> Tambah {cfg.singular}
        </button>
      </header>

      {loading && !data ? (
        <LoadingState label={`Memuat ${cfg.plural.toLowerCase()}…`} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data && data.length === 0 ? (
        <EmptyState title="Belum ada data" text={cfg.emptyText} />
      ) : (
        groups.map((g) => (
          <section key={g.key || 'all'} className="list-group">
            {cfg.group && <h2 className="list-group__title">{cfg.groupLabel?.(g.key) ?? g.key}</h2>}
            <ul className="rows">
              {g.rows.map((row, i) => {
                const thumb = cfg.thumb?.(row);
                const badges = cfg.badges?.(row) ?? [];
                return (
                  <li key={row.id} className="row-card">
                    {cfg.thumb && <div className="row-card__thumb">{thumb ? <img src={mediaUrl(thumb) ?? ''} alt="" loading="lazy" /> : <span>no image</span>}</div>}
                    <div className="row-card__main">
                      <strong>{cfg.title(row)}</strong>
                      {cfg.subtitle?.(row) ? <span className="row-card__sub">{cfg.subtitle(row)}</span> : null}
                      {badges.length > 0 && (
                        <span className="row-card__badges">
                          {badges.map((b) => (
                            <span key={b} className={`badge ${b === 'Disembunyikan' || b === 'Draft' ? 'badge--muted' : ''}`}>
                              {b}
                            </span>
                          ))}
                        </span>
                      )}
                    </div>
                    <div className="row-card__actions">
                      {cfg.orderable && (
                        <>
                          <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={() => void move(g.rows, i, -1)} disabled={busy || i === 0} aria-label={`Naikkan ${cfg.title(row)}`}>
                            <FiArrowUp />
                          </button>
                          <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={() => void move(g.rows, i, 1)} disabled={busy || i === g.rows.length - 1} aria-label={`Turunkan ${cfg.title(row)}`}>
                            <FiArrowDown />
                          </button>
                        </>
                      )}
                      <button type="button" className="btn btn--blue btn--sm" onClick={() => setEditing(row)}>
                        <FiEdit2 aria-hidden="true" /> Edit
                      </button>
                      <button type="button" className="btn btn--danger btn--icon btn--sm" onClick={() => void remove(row)} disabled={busy} aria-label={`Hapus ${cfg.title(row)}`}>
                        <FiTrash2 />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}

      {editing && (
        <Modal title={editing === 'new' ? `Tambah ${cfg.singular}` : `Edit ${cfg.singular}`} onClose={() => { setEditing(null); reload(); }} wide>
          <EntityForm
            key={editing === 'new' ? 'new' : editing.id}
            fields={cfg.fields}
            media={cfg.media}
            row={editing === 'new' ? null : editing}
            endpoint={cfg.endpoint}
            mode="collection"
            idPrefix={`r-${cfg.singular}`}
            extra={cfg.extra}
            onSaved={(_, complete) => {
              reload();
              if (complete) setEditing(null);
            }}
            onCancel={() => { setEditing(null); reload(); }}
          />
        </Modal>
      )}
    </div>
  );
}
