import type { ReactNode } from 'react';
import { FiAlertCircle, FiInbox } from 'react-icons/fi';

export function LoadingState({ label = 'Memuat…' }: { label?: string }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ title, text, icon }: { title: string; text?: string; icon?: ReactNode }) {
  return (
    <div className="state">
      <div className="state__icon">{icon ?? <FiInbox />}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state state--error" role="alert">
      <div className="state__icon">
        <FiAlertCircle />
      </div>
      <h3>Ups, ada yang tidak beres</h3>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  );
}
