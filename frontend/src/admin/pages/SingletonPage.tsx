import { FiTrash2 } from 'react-icons/fi';
import { api, useAsync } from '../../api/client';
import { ErrorState, LoadingState } from '../../components/States';
import { EntityForm } from '../components/EntityForm';
import { useConfirm, useFail, useToast } from '../components/Feedback';
import type { FieldDef, MediaDef, Row } from '../forms';
import { useDocumentMeta } from '../../lib/meta';

interface Props {
  title: string;
  intro: string;
  endpoint: string;
  fields: FieldDef[];
  media: MediaDef[];
  createMethod: 'POST' | 'PUT';
  deletable?: boolean;
}

export default function SingletonPage({ title, intro, endpoint, fields, media, createMethod, deletable }: Props) {
  useDocumentMeta({ title: `${title} — Admin`, noindex: true });
  const toast = useToast();
  const fail = useFail();
  const confirm = useConfirm();
  const { data, loading, error, reload, setData } = useAsync<Row | null>(() => api.get<Row | null>(endpoint), [endpoint]);

  async function remove() {
    const yes = await confirm({ title: `Hapus ${title}?`, message: 'Seluruh data dan file di bagian ini akan dihapus permanen, dan website publik akan menjadi kosong sampai kamu mengisinya lagi.', confirmLabel: 'Hapus', danger: true });
    if (!yes) return;
    try {
      await api.del(endpoint);
      toast.success(`${title} dihapus`);
      setData(null);
      reload();
    } catch (err) {
      fail(err, 'Gagal menghapus');
    }
  }

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
      </header>

      {loading && data === null ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="panel">
          {!data && <p className="notice">Belum ada data. Isi formulir di bawah lalu simpan untuk membuatnya.</p>}
          <EntityForm
            key={data ? `row-${data.id}` : 'none'}
            fields={fields}
            media={media}
            row={data}
            endpoint={endpoint}
            mode="singleton"
            createMethod={createMethod}
            idPrefix={`s-${endpoint.split('/').pop()}`}
            submitLabel="Simpan perubahan"
            onSaved={(row) => setData(row)}
            footerExtra={
              deletable && data ? (
                <button type="button" className="btn btn--danger" onClick={() => void remove()} style={{ marginRight: 'auto' }}>
                  <FiTrash2 aria-hidden="true" /> Hapus {title}
                </button>
              ) : null
            }
          />
        </div>
      )}
    </div>
  );
}
