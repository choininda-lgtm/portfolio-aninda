import type { ReactNode } from 'react';

export function SectionHead({ eyebrow, title, subtitle, id }: { eyebrow: string; title: ReactNode; subtitle?: string; id?: string }) {
  return (
    <header className="section-head">
      <span className="chip chip--hand">{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      {subtitle && <p className="section-head__sub">{subtitle}</p>}
    </header>
  );
}
