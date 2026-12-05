import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { setAuthCookie, clearAuthCookie } from '../utils/cookieHelper.js';

const BCRYPT_ROUNDS = 12;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user) {
  return {
    id: user._id,
    memberCode: user.memberCode,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

function signToken(user, rememberMe = false) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: rememberMe ? env.jwtRememberExpiresIn : env.jwtExpiresIn }
  );
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw new AppError(400, 'Name must be at least 2 characters', 'VALIDATION_ERROR');
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    throw new AppError(400, 'Please provide a valid email address', 'VALIDATION_ERROR');
  }
  if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
    throw new AppError(400, 'Please provide a valid phone number', 'VALIDATION_ERROR');
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    throw new AppError(400, 'Password must be at least 8 characters', 'VALIDATION_ERROR');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError(409, 'An account with this email already exists', 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  // Never trust role from request body; always assign 'member' on public registration
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    passwordHash,
    role: 'member',
  });

  const token = signToken(user, false);
  setAuthCookie(res, token, false);

  res.status(201).json({
    success: true,
    message: 'Account registered successfully',
    data: { user: sanitizeUser(user) },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe = false } = req.body || {};

  if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
    throw new AppError(400, 'Email and password are required', 'VALIDATION_ERROR');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError(403, 'Account is suspended. Contact FITZONE support.', 'ACCOUNT_SUSPENDED');
  }

  const remember = Boolean(rememberMe);
  const token = signToken(user, remember);
  setAuthCookie(res, token, remember);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: { user: sanitizeUser(user) },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved',
    data: { user: sanitizeUser(req.user) },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body || {};
  const updates = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      throw new AppError(400, 'Name must be at least 2 characters', 'VALIDATION_ERROR');
    }
    updates.name = name.trim();
  }

  if (phone !== undefined) {
    if (typeof phone !== 'string' || phone.trim().length < 7) {
      throw new AppError(400, 'Please provide a valid phone number', 'VALIDATION_ERROR');
    }
    updates.phone = phone.trim();
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(400, 'No valid profile fields provided to update', 'VALIDATION_ERROR');
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: sanitizeUser(updated) },
  });
});
