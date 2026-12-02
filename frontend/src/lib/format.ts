const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function parts(iso: string): [number, number, number] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** "2026-08-28" → "28 Agustus 2026" */
export function formatDate(iso?: string | null): string {
  if (!iso) return '';
  const p = parts(iso);
  return p ? `${p[2]} ${MONTHS[p[1] - 1]} ${p[0]}` : '';
}

/** "2026-08-28" → "Agustus 2026" */
export function formatMonthYear(iso?: string | null): string {
  if (!iso) return '';
  const p = parts(iso);
  return p ? `${MONTHS[p[1] - 1]} ${p[0]}` : '';
}

/** 3.57 → "3,57" */
export function formatGpa(value?: number | null): string {
  if (value === null || value === undefined) return '';
  return value.toFixed(2).replace('.', ',');
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
