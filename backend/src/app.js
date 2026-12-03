import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apkAnalysisRoutes from './routes/apkAnalysisRoutes.js';
import authRoutes from './routes/authRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import socialEngineeringRoutes from './routes/socialEngineeringRoutes.js';
import urlAnalysisRoutes from './routes/urlAnalysisRoutes.js';

const app = express();

// Trust first reverse-proxy hop (required on Render / PaaS for accurate rate-limit IP handling)
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser health checks / server-to-server requests with no Origin header
      if (!origin) {
        return callback(null, true);
      }
      const normalized = origin.replace(/\/+$/, '');
      if (env.ALLOWED_CORS_ORIGINS.includes(normalized)) {
        return callback(null, true);
      }
      const err = new Error('Origin not allowed by CORS policy.');
      err.statusCode = 403;
      err.code = 'CORS_FORBIDDEN';
      return callback(err);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '100kb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'RATE_LIMITED',
    message: 'Too many requests from this IP. Please try again later.',
  },
});

app.use('/api', apiLimiter);
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/url-analysis', urlAnalysisRoutes);
app.use('/api/social-engineering', socialEngineeringRoutes);
app.use('/api/apk-analysis', apkAnalysisRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
