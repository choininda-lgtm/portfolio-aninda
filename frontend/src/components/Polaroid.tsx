import { useState, type CSSProperties, type ReactNode } from 'react';
import { CameraDoodle } from './Decor';

type CSSVars = CSSProperties & Record<`--${string}`, string | number>;

interface Props {
  src: string | null;
  alt: string;
  caption?: ReactNode;
  tilt?: number;
  ratio?: string;
  tape?: 'pink' | 'blue' | 'dots' | 'none';
  placeholder?: string;
  className?: string;
  priority?: boolean;
  children?: ReactNode;
}

/** Foto bergaya polaroid. Jika gambar belum ada / gagal dimuat → placeholder manis. */
export function Polaroid({ src, alt, caption, tilt = -3, ratio = '1 / 1', tape = 'pink', placeholder = 'foto segera hadir', className = '', priority = false, children }: Props) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  const style: CSSVars = { '--tilt': `${tilt}deg`, '--ratio': ratio };

  return (
    <figure className={`polaroid ${className}`} style={style}>
      {tape !== 'none' && <span className={`tape ${tape === 'blue' ? 'tape--blue' : tape === 'dots' ? 'tape--dots' : ''}`} aria-hidden="true" />}
      <div className="polaroid__photo">
        {showImage ? (
          <img src={src!} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />
        ) : (
          <div className="photo-placeholder" role="img" aria-label={`${alt} (belum ada foto)`}>
            <CameraDoodle />
            <span>{placeholder}</span>
          </div>
        )}
        {children}
      </div>
      {caption && <figcaption className="polaroid__caption">{caption}</figcaption>}
    </figure>
  );
}

/** Gambar biasa dengan fallback placeholder. */
export function MediaImage({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`photo-placeholder ${className ?? ''}`} role="img" aria-label={`${alt} (belum ada gambar)`}>
        <CameraDoodle />
      </div>
    );
  }
  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
