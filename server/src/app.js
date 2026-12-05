import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import { getDBStatus } from './config/db.js';
import { sanitizeRequest } from './middlewares/sanitizeMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import planRoutes from './routes/planRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import membershipRoutes from './routes/membershipRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { webhook as razorpayWebhook } from './controllers/paymentController.js';
import { notFoundHandler, errorHandler } from './middlewares/errorMiddleware.js';

const app = express();

if (env.nodeEnv === 'production') {
  app.set('trust proxy', 1);
}

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

// Raw body parser MUST precede express.json() for Razorpay webhook HMAC verification
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  razorpayWebhook
);

app.use(express.json());
app.use(cookieParser());
app.use(sanitizeRequest);

app.get('/api/health', (_req, res) => {
  const dbStatus = getDBStatus();
  res.status(200).json({
    success: true,
    message: 'FITZONE API is running',
    database: dbStatus.state,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/memberships', membershipRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
