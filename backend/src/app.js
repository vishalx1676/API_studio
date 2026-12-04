import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// Render terminates TLS at a reverse proxy; trust 1 hop for req.secure and rate-limit IPs.
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5174')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const vercelPreviewPatterns = allowedOrigins
  .map((origin) => origin.match(/^https:\/\/([a-z0-9-]+)\.vercel\.app$/i))
  .filter(Boolean)
  .map((match) => new RegExp(`^https://${match[1]}(?:-[a-z0-9-]+)?\\.vercel\\.app$`, 'i'));

const isAllowedOrigin = (origin) => {
  const normalized = origin.replace(/\/+$/, '');
  return (
    allowedOrigins.includes(normalized) ||
    vercelPreviewPatterns.some((pattern) => pattern.test(normalized))
  );
};

// Cookies require credentials:true and an exact frontend origin.
app.use(cors({
  origin(origin, callback) {
    if (!origin || isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
}));

app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 180,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
}));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'api-studio' });
});

app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/history', historyRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
