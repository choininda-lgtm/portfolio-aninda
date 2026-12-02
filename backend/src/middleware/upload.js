import path from 'node:path';
import multer from 'multer';
import { HttpError } from '../utils/http.js';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB (CV)

const IMAGE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};
const PDF_TYPES = { 'application/pdf': ['.pdf'] };

export const EXTENSION_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

/** Deteksi tipe file asli dari magic bytes — tidak mempercayai header/nama dari klien. */
export function detectMime(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') return 'application/pdf';
  return null;
}

function buildUploader(types, maxBytes, label) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1, fields: 10, fieldSize: 16 * 1024, parts: 12 },
    fileFilter(req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const allowedExt = types[file.mimetype];
      if (!allowedExt || !allowedExt.includes(ext)) {
        return cb(new HttpError(415, `Format file tidak didukung. Gunakan ${label}.`));
      }
      return cb(null, true);
    },
  }).single('file');

  return (req, res, next) => {
    upload(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new HttpError(413, `Ukuran file maksimal ${Math.round(maxBytes / 1024 / 1024)} MB.`));
        }
        return next(new HttpError(400, 'Upload file tidak valid.'));
      }
      if (err) return next(err);
      if (!req.file) return next(new HttpError(400, 'File belum dipilih.'));
      const real = detectMime(req.file.buffer);
      if (!real || !types[real]) {
        return next(new HttpError(415, `Isi file tidak sesuai format ${label}.`));
      }
      req.file.detectedMime = real;
      return next();
    });
  };
}

export const uploadImage = buildUploader(IMAGE_TYPES, MAX_IMAGE_BYTES, 'JPG, PNG, atau WEBP (maks. 2 MB)');
export const uploadPdf = buildUploader(PDF_TYPES, MAX_PDF_BYTES, 'PDF (maks. 5 MB)');

/** Pilih uploader sesuai jenis field media. */
export function uploaderFor(kind) {
  return kind === 'pdf' ? uploadPdf : uploadImage;
}
