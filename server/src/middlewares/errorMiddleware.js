import AppError from '../utils/AppError.js';
import env from '../config/env.js';

export function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.originalUrl}`, 'NOT_FOUND'));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'Internal Server Error';
  const details = err.details || undefined;

  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = 'Invalid resource identifier format';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
  } else if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    message = 'Resource already exists';
  }

  const errorPayload = { code };
  if (details) {
    errorPayload.details = details;
  }
  if (env.nodeEnv !== 'production' && err.stack) {
    errorPayload.stack = err.stack;
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: errorPayload,
  });
}
