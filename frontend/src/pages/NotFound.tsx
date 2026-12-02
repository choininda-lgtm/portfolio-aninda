import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../lib/meta';
import { HeartSticker } from '../components/Decor';

export default function NotFound() {
  useDocumentMeta({ title: 'Halaman tidak ditemukan', noindex: true });
  return (
    <main className="shell notfound">
      <div className="paper paper--grid notfound__card">
        <span className="tape" aria-hidden="true" />
        <HeartSticker className="notfound__heart" size={64} style={{ '--r': '10deg' }} />
        <p className="hand notfound__code">404</p>
        <h1>Halaman ini hilang dari scrapbook</h1>
        <p>Alamat yang kamu buka tidak ditemukan. Yuk kembali ke beranda.</p>
        <Link to="/" className="btn">Ke beranda</Link>
      </div>
    </main>
  );
}
