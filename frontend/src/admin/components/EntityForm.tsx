import { useState, type ReactNode } from 'react';
import { FiSave } from 'react-icons/fi';
import { api } from '../../api/client';
import { FormFields } from './FormFields';
import { ImageField } from './ImageField';
import { useFail, useToast } from './Feedback';
import { applyMedia, emptyMedia, initialValues, serverErrors, toPayload, useBusy, validateValues, type Errors, type FieldDef, type MediaDef, type MediaMap, type Row, type Values } from '../forms';

interface Props {
  fields: FieldDef[];
  media?: MediaDef[];
  row: Row | null;
  /** koleksi: '/api/admin/skills' (id ditambahkan otomatis). singleton: '/api/admin/profile'. */
  endpoint: string;
  mode: 'collection' | 'singleton';
  /** singleton yang belum ada: POST (profile) atau PUT/upsert (settings). */
  createMethod?: 'POST' | 'PUT';
  idPrefix: string;
  submitLabel?: string;
  onSaved: (row: Row, complete: boolean) => void;
  onCancel?: () => void;
  extra?: (row: Row | null) => ReactNode;
  footerExtra?: ReactNode;
}

export function EntityForm({ fields, media = [], row, endpoint, mode, createMethod = 'POST', idPrefix, submitLabel = 'Simpan', onSaved, onCancel, extra, footerExtra }: Props) {
  const toast = useToast();
  const fail = useFail();
  const { busy, run } = useBusy();

  const [current, setCurrent] = useState<Row | null>(row);
  const [values, setValues] = useState<Values>(() => initialValues(fields, row));
  const [errors, setErrors] = useState<Errors>({});
  const [mediaState, setMediaState] = useState<MediaMap>(() => emptyMedia(media));

  const change = (name: string, value: string | boolean) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  async function save() {
    const found = validateValues(fields, values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error('Periksa kembali isian yang ditandai merah.');
      return;
    }

    await run(async () => {
      let saved: Row;
      try {
        const payload = toPayload(fields, values);
        if (mode === 'collection') {
          saved = current ? await api.put<Row>(`${endpoint}/${current.id}`, payload) : await api.post<Row>(endpoint, payload);
        } else {
          saved = current || createMethod === 'PUT' ? await api.put<Row>(endpoint, payload) : await api.post<Row>(endpoint, payload);
        }
      } catch (err) {
        setErrors(serverErrors(err));
        fail(err, 'Gagal menyimpan');
        return;
      }

      const base = mode === 'collection' ? `${endpoint}/${saved.id}` : endpoint;
      const hasMediaWork = media.some((d) => mediaState[d.field]?.file || mediaState[d.field]?.remove);
      const failures = hasMediaWork ? await applyMedia(base, media, mediaState) : [];

      let fresh = saved;
      try {
        fresh = await api.get<Row>(base);
      } catch {
        /* pakai data yang baru disimpan */
      }
      setCurrent(fresh);
      setMediaState(emptyMedia(media));

      if (failures.length > 0) {
        toast.error(`Data tersimpan, tetapi file gagal diunggah — ${failures.join('; ')}`);
        onSaved(fresh, false);
      } else {
        toast.success(mode === 'collection' && !row ? 'Berhasil ditambahkan' : 'Perubahan berhasil disimpan');
        onSaved(fresh, true);
      }
    });
  }

  return (
    <form
      className="entity-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <FormFields fields={fields} values={values} errors={errors} onChange={change} idPrefix={idPrefix} />

      {media.length > 0 && (
        <div className="entity-form__media">
          {media.map((d) => (
            <ImageField key={d.field} def={d} currentId={(current?.[d.field] as number | null | undefined) ?? null} state={mediaState[d.field]} onChange={(next) => setMediaState((s) => ({ ...s, [d.field]: next }))} />
          ))}
        </div>
      )}

      {extra?.(current)}

      <div className="entity-form__footer">
        {footerExtra}
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={busy}>
            Batal
          </button>
        )}
        <button type="submit" className="btn" disabled={busy}>
          <FiSave aria-hidden="true" /> {busy ? 'Menyimpan…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
