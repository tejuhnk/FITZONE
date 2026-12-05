import rateLimit from 'express-rate-limit';

function createLimiter(windowMs, max, message) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message,
        error: { code: 'RATE_LIMIT_EXCEEDED' },
      });
    },
  });
}

export const authLimiter = createLimiter(
  15 * 60 * 1000,
  30,
  'Too many authentication attempts. Please try again later.'
);

export const paymentLimiter = createLimiter(
  15 * 60 * 1000,
  40,
  'Too many payment requests. Please wait a moment and try again.'
);
