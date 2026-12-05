import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME } from '../utils/cookieHelper.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError(401, 'Invalid or expired authentication token', 'UNAUTHORIZED');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError(401, 'User account no longer exists', 'UNAUTHORIZED');
  }

  if (!user.isActive) {
    throw new AppError(403, 'Account is suspended. Contact FITZONE support.', 'ACCOUNT_SUSPENDED');
  }

  req.user = user;
  next();
});

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError(403, 'Administrator access required', 'FORBIDDEN'));
  }
  return next();
}
