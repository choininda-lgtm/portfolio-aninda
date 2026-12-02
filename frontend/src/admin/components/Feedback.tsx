import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { FiAlertTriangle, FiCheckCircle, FiX, FiXCircle } from 'react-icons/fi';
import { ApiError } from '../../api/client';
import { isUnauthorized, useAuth } from '../auth';

/* ---------------- Toast ---------------- */
interface Toast {
  id: number;
  kind: 'success' | 'error';
  text: string;
}
interface ToastApi {
  success: (text: string) => void;
  error: (text: string) => void;
}
const ToastCtx = createContext<ToastApi | null>(null);

/* ---------------- Confirm ---------------- */
interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}
type ConfirmFn = (opts: ConfirmOptions) => Promise<boolean>;
const ConfirmCtx = createContext<ConfirmFn | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(1);

  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = idRef.current++;
    setToasts((t) => [...t.slice(-3), { id, kind, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 4000);
  }, []);

  const api = useRef<ToastApi>({ success: (t) => push('success', t), error: (t) => push('error', t) });

  const [dialog, setDialog] = useState<{ opts: ConfirmOptions; resolve: (v: boolean) => void } | null>(null);
  const confirm = useCallback<ConfirmFn>((opts) => new Promise<boolean>((resolve) => setDialog({ opts, resolve })), []);
  const close = (v: boolean) => {
    dialog?.resolve(v);
    setDialog(null);
  };

  useEffect(() => {
    if (!dialog) return undefined;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialog]);

  return (
    <ToastCtx.Provider value={api.current}>
      <ConfirmCtx.Provider value={confirm}>
        {children}

        <div className="toasts" aria-live="polite" aria-atomic="false">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast--${t.kind}`} role={t.kind === 'error' ? 'alert' : 'status'}>
              {t.kind === 'success' ? <FiCheckCircle aria-hidden="true" /> : <FiXCircle aria-hidden="true" />}
              <span>{t.text}</span>
              <button type="button" onClick={() => setToasts((l) => l.filter((x) => x.id !== t.id))} aria-label="Tutup notifikasi">
                <FiX />
              </button>
            </div>
          ))}
        </div>

        {dialog && (
          <div className="modal-backdrop" onClick={() => close(false)}>
            <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" aria-describedby="dlg-msg" onClick={(e) => e.stopPropagation()}>
              <div className={`dialog__icon ${dialog.opts.danger ? 'is-danger' : ''}`}>
                <FiAlertTriangle aria-hidden="true" />
              </div>
              <h2 id="dlg-title">{dialog.opts.title}</h2>
              <p id="dlg-msg">{dialog.opts.message}</p>
              <div className="dialog__actions">
                <button type="button" className="btn btn--ghost" onClick={() => close(false)} autoFocus>
                  Batal
                </button>
                <button type="button" className={`btn ${dialog.opts.danger ? 'btn--danger-solid' : ''}`} onClick={() => close(true)}>
                  {dialog.opts.confirmLabel ?? 'Ya, lanjutkan'}
                </button>
              </div>
            </div>
          </div>
        )}
      </ConfirmCtx.Provider>
    </ToastCtx.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast harus di dalam FeedbackProvider');
  return ctx;
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmCtx);
  if (!ctx) throw new Error('useConfirm harus di dalam FeedbackProvider');
  return ctx;
}

/** Tampilkan error API sebagai toast; bila 401 → sesi dianggap habis. */
export function useFail() {
  const toast = useToast();
  const { expire } = useAuth();
  return useCallback(
    (err: unknown, prefix?: string) => {
      if (isUnauthorized(err)) {
        toast.error('Sesi berakhir. Silakan login kembali.');
        expire();
        return;
      }
      const msg = err instanceof ApiError || err instanceof Error ? err.message : 'Terjadi kesalahan';
      toast.error(prefix ? `${prefix}: ${msg}` : msg);
    },
    [toast, expire],
  );
}
