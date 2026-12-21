import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { AppError } from './utils/AppError.js';
import { errorHandler } from './middlewares/error.middleware.js';
import apiRoutes from './routes/index.js';

const app = express();

// Trust reverse proxy headers (required on Vercel for secure cookies / client IP)
app.set('trust proxy', 1);

const normalizeOrigin = (url) => (url ? url.trim().replace(/\/+$/, '') : '');

const getAllowedOrigins = () => {
  const configured = (process.env.CLIENT_URL || '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  if (process.env.VERCEL_URL) {
    configured.push(`https://${normalizeOrigin(process.env.VERCEL_URL)}`);
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    configured.push(`https://${normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL)}`);
  }

  if (configured.length === 0) {
    configured.push('http://localhost:5173');
  }

  return configured;
};

// Security & parsing middlewares
app.use(
  helmet({
    // Required so Google Sign-In and Facebook Login popups can communicate back
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / server-to-server requests without an Origin header
      if (!origin) return callback(null, true);
      const allowed = getAllowedOrigins();
      if (allowed.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true, // Required for httpOnly JWT cookies
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Health check (does not fail if DB is still connecting)
app.get('/api/health', (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.status(200).json({
    success: true,
    status: 'OK',
    db: dbStates[mongoose.connection.readyState] || 'unknown',
  });
});

// Ensure MongoDB connection is established before handling API routes (for serverless)
app.use('/api', async (req, res, next) => {
  // Fast-path unauthenticated /auth/me checks without waiting on a DB cold start
  if (
    req.method === 'GET' &&
    req.path === '/auth/me' &&
    !req.cookies?.token &&
    !req.headers.authorization
  ) {
    return next();
  }

  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// Mount API routes
app.use('/api', apiRoutes);

// Catch-all 404 handler
app.use((req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;