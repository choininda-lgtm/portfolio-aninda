import { useState } from 'react';
import { FiAward, FiEye, FiExternalLink } from 'react-icons/fi';
import type { Certificate } from '../api/types';
import { mediaUrl } from '../api/client';
import { formatMonthYear } from '../lib/format';
import { MediaImage } from '../components/Polaroid';
import { Lightbox } from '../components/Lightbox';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { EmptyState } from '../components/States';

export function Certificates({ certificates }: { certificates: Certificate[] }) {
  const [open, setOpen] = useState<{ src: string; alt: string } | null>(null);

  return (
    <section id="certificates" className="section" aria-labelledby="cert-title">
      <div className="container">
        <SectionHead eyebrow="little proofs" title={<>Sertifikat & <em>kompetensi</em></>} id="cert-title" />
        {certificates.length === 0 ? (
          <EmptyState title="Belum ada sertifikat" text="Sertifikat akan ditampilkan di sini." icon={<FiAward />} />
        ) : (
          <div className="cert-grid">
            {certificates.map((c, i) => {
              const img = mediaUrl(c.image_media_id);
              return (
                <Reveal key={c.id} delay={(i % 3) * 80}>
                  <article className="cert paper paper--grid">
                    <span className={`tape ${i % 2 ? 'tape--blue' : 'tape--dots'}`} aria-hidden="true" />
                    <div className="cert__frame">
                      <MediaImage src={img} alt={`Sertifikat ${c.title}`} />
                    </div>
                    <div className="cert__body">
                      <h3>{c.title}</h3>
                      {c.issuer && <p className="cert__issuer">{c.issuer}</p>}
                      {c.issue_date && <p className="cert__date hand">Diterbitkan {formatMonthYear(c.issue_date)}</p>}
                      {c.credential_id && <p className="cert__id">ID: {c.credential_id}</p>}
                      {c.description && <p className="cert__desc">{c.description}</p>}
                      <div className="cert__actions">
                        {img && (
                          <button type="button" className="btn btn--sm" onClick={() => setOpen({ src: img, alt: `Sertifikat ${c.title}` })}>
                            <FiEye aria-hidden="true" /> Lihat Sertifikat
                          </button>
                        )}
                        {c.credential_url && (
                          <a className="btn btn--ghost btn--sm" href={c.credential_url} target="_blank" rel="noopener noreferrer">
                            <FiExternalLink aria-hidden="true" /> Verifikasi
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
      {open && <Lightbox src={open.src} alt={open.alt} onClose={() => setOpen(null)} />}
    </section>
  );
}
