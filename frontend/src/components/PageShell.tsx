import type { ReactNode } from 'react';
import { LoadingState } from './States';

/** Pembungkus halaman untuk state loading / kosong / error sebelum navbar siap. */
export function PageShell({ loading = false, children }: { loading?: boolean; children?: ReactNode }) {
  return (
    <main className="shell">
      {loading ? (
        <div className="container shell__loading">
          <div className="skeleton shell__sk1" />
          <div className="skeleton shell__sk2" />
          <LoadingState label="Menyiapkan scrapbook…" />
        </div>
      ) : (
        children
      )}
    </main>
  );
}
