import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { corsOptions, originGuard } from './middleware/security.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { routes } from './routes/index.js';

const app = express();

app.set('trust proxy', env.trustProxy); // Render berada di belakang proxy → IP asli untuk rate limit
app.disable('x-powered-by');

app.use(
  helmet({
    // API ini hanya mengirim JSON/gambar; CSP ketat tanpa sumber apa pun.
    contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
    // Gambar/CV harus bisa dimuat dari domain frontend yang berbeda.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'no-referrer' },
  }),
);
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(originGuard);

app.get('/', (req, res) => res.json({ success: true, data: { name: 'portfolio-api', status: 'running' } }));
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
