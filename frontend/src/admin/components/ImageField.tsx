import { useEffect, useRef, useState } from 'react';
import { FiFileText, FiImage, FiRotateCcw, FiTrash2, FiUpload } from 'react-icons/fi';
import { cvUrl, mediaUrl } from '../../api/client';
import { checkFile, type MediaDef, type MediaState } from '../forms';

interface Props {
  def: MediaDef;
  currentId: number | null;
  state: MediaState;
  onChange: (next: MediaState) => void;
}

/** Pilih file → pratinjau langsung (belum diunggah) → diunggah saat tombol Simpan ditekan. */
export function ImageField({ def, currentId, state, onChange }: Props) {
  const kind = def.kind ?? 'image';
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!state.file || kind !== 'image') {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(state.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [state.file, kind]);

  const pick = (file: File | undefined) => {
    if (!file) return;
    const problem = checkFile(file, kind);
    if (problem) {
      setError(problem);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    setError(null);
    onChange({ file, remove: false });
  };

  const hasCurrent = Boolean(currentId) && !state.remove;
  const inputId = `m-${def.field}`;

  return (
    <div className="imgfield">
      <span className="field-label">{def.label}</span>

      <div className="imgfield__box">
        <div className={`imgfield__preview ${kind === 'pdf' ? 'is-pdf' : ''}`}>
          {kind === 'image' ? (
            preview ? (
              <img src={preview} alt={`Pratinjau ${def.label}`} />
            ) : hasCurrent ? (
              <img src={mediaUrl(currentId) ?? ''} alt={`${def.label} saat ini`} />
            ) : (
              <span className="imgfield__empty">
                <FiImage aria-hidden="true" /> Belum ada gambar
              </span>
            )
          ) : (
            <span className="imgfield__empty">
              <FiFileText aria-hidden="true" />
              {state.file ? state.file.name : hasCurrent ? 'CV (PDF) sudah diunggah' : 'Belum ada file'}
            </span>
          )}
        </div>

        <div className="imgfield__actions">
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            className="sr-only"
            accept={kind === 'pdf' ? 'application/pdf' : 'image/jpeg,image/png,image/webp'}
            onChange={(e) => pick(e.target.files?.[0])}
          />
          <label htmlFor={inputId} className="btn btn--sm btn--blue" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inputRef.current?.click())}>
            <FiUpload aria-hidden="true" /> {hasCurrent || state.file ? 'Ganti file' : 'Pilih file'}
          </label>

          {state.file && (
            <button type="button" className="btn btn--sm btn--ghost" onClick={() => { onChange({ file: null, remove: false }); setError(null); if (inputRef.current) inputRef.current.value = ''; }}>
              <FiRotateCcw aria-hidden="true" /> Batalkan pilihan
            </button>
          )}
          {!state.file && hasCurrent && (
            <>
              {kind === 'pdf' && (
                <a className="btn btn--sm btn--ghost" href={cvUrl()} target="_blank" rel="noopener noreferrer">
                  Lihat file
                </a>
              )}
              <button type="button" className="btn btn--sm btn--danger" onClick={() => onChange({ file: null, remove: true })}>
                <FiTrash2 aria-hidden="true" /> Hapus
              </button>
            </>
          )}
          {state.remove && (
            <button type="button" className="btn btn--sm btn--ghost" onClick={() => onChange({ file: null, remove: false })}>
              <FiRotateCcw aria-hidden="true" /> Batal hapus
            </button>
          )}
        </div>
      </div>

      <p className="field__hint">
        {state.file ? 'Pratinjau — file baru akan diunggah saat kamu menekan Simpan.' : state.remove ? 'File akan dihapus saat kamu menekan Simpan.' : def.help ?? (kind === 'pdf' ? 'Format PDF, maks. 5 MB.' : 'JPG, PNG, atau WEBP, maks. 2 MB.')}
      </p>
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
