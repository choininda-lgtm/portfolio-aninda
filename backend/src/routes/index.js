import { Router } from 'express';
import { query } from '../config/db.js';
import { adminLimiter, contactLimiter, loginLimiter, mediaLimiter, publicLimiter, requireCsrf } from '../middleware/security.js';
import { requireAuth } from '../middleware/auth.js';
import { RESOURCES, SINGLETONS } from '../services/resources.js';
import { uploadImage } from '../middleware/upload.js';

import * as auth from '../controllers/auth.controller.js';
import * as pub from '../controllers/public.controller.js';
import * as admin from '../controllers/admin.controller.js';
import * as images from '../controllers/projectImages.controller.js';
import { serveMedia } from '../controllers/media.controller.js';
import { createResourceController } from '../controllers/resource.controller.js';
import { createSingletonController } from '../controllers/singleton.controller.js';
import { resolveOwner, pickUploader, uploadOwnerMedia, deleteOwnerMedia } from '../controllers/ownerMedia.controller.js';

const noStore = (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
};

/* ---------------- Health ---------------- */
const health = Router();
health.get('/', async (req, res) => {
  try {
    await query('SELECT 1');
    res.json({ success: true, data: { status: 'ok' } });
  } catch {
    res.status(503).json({ success: false, error: { message: 'Database tidak dapat dijangkau' } });
  }
});

/* ---------------- Auth ---------------- */
const authRouter = Router();
authRouter.use(noStore);
authRouter.get('/csrf', auth.csrf);
authRouter.post('/login', loginLimiter, requireCsrf, auth.login);
authRouter.post('/logout', requireCsrf, auth.logout);
authRouter.get('/me', requireAuth, auth.me);

/* ---------------- Public (read-only + contact) ---------------- */
// Catatan: POST /contact sengaja tanpa CSRF — endpoint publik tanpa sesi.
// Dilindungi oleh origin whitelist, rate limit ketat, validasi, dan honeypot.
const publicRouter = Router();
publicRouter.use(publicLimiter);
publicRouter.get('/portfolio', pub.getPortfolio);
publicRouter.get('/projects/:slug', pub.getProject);
publicRouter.get('/cv', pub.downloadCv);
publicRouter.post('/contact', contactLimiter, pub.sendContact);

/* ---------------- Media (gambar dari BLOB) ---------------- */
const mediaRouter = Router();
mediaRouter.get('/:id', mediaLimiter, serveMedia);

/* ---------------- Admin (semua butuh login + CSRF) ---------------- */
const adminRouter = Router();
adminRouter.use(adminLimiter, noStore, requireAuth, requireCsrf);

adminRouter.get('/stats', admin.getStats);
adminRouter.post('/account/password', auth.changePassword);

// Singleton: profile & settings
for (const cfg of Object.values(SINGLETONS)) {
  const c = createSingletonController(cfg);
  const base = `/${cfg.path}`;
  adminRouter.get(base, c.get);
  adminRouter.post(base, c.create);
  adminRouter.put(base, c.update);
  adminRouter.delete(base, c.remove);
  const owner = resolveOwner({ table: cfg.table, media: cfg.media, singleton: true });
  adminRouter.post(`${base}/media/:field`, owner, pickUploader, uploadOwnerMedia);
  adminRouter.delete(`${base}/media/:field`, owner, deleteOwnerMedia);
}

// Koleksi: skills, projects, certificates, education, experiences, social-links
for (const cfg of Object.values(RESOURCES)) {
  const c = createResourceController(cfg);
  const base = `/${cfg.path}`;
  adminRouter.get(base, c.list);
  adminRouter.post(base, c.create);
  adminRouter.put(`${base}/reorder`, c.reorder); // sebelum /:id
  adminRouter.get(`${base}/:id(\\d+)`, c.get);
  adminRouter.put(`${base}/:id(\\d+)`, c.update);
  adminRouter.delete(`${base}/:id(\\d+)`, c.remove);
  if (Object.keys(cfg.media).length) {
    const owner = resolveOwner({ table: cfg.table, media: cfg.media });
    adminRouter.post(`${base}/:id(\\d+)/media/:field`, owner, pickUploader, uploadOwnerMedia);
    adminRouter.delete(`${base}/:id(\\d+)/media/:field`, owner, deleteOwnerMedia);
  }
}

// Galeri project
adminRouter.get('/projects/:id(\\d+)/images', images.listImages);
adminRouter.post('/projects/:id(\\d+)/images', uploadImage, images.addImage);
adminRouter.put('/projects/:id(\\d+)/images/reorder', images.reorderImages);
adminRouter.put('/project-images/:imageId(\\d+)', images.updateImage);
adminRouter.post('/project-images/:imageId(\\d+)/file', uploadImage, images.replaceImageFile);
adminRouter.delete('/project-images/:imageId(\\d+)', images.deleteImage);

// Pesan kontak
adminRouter.get('/messages', admin.listMessages);
adminRouter.patch('/messages/:id(\\d+)', admin.updateMessage);
adminRouter.delete('/messages/:id(\\d+)', admin.deleteMessage);

export const routes = Router();
routes.use('/health', health);
routes.use('/auth', authRouter);
routes.use('/public', publicRouter);
routes.use('/media', mediaRouter);
routes.use('/admin', adminRouter);
