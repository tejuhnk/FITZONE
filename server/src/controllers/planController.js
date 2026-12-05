import mongoose from 'mongoose';
import Plan from '../models/Plan.js';
import OrderPayment from '../models/OrderPayment.js';
import Membership from '../models/Membership.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

function normalizeSlug(name, slug) {
  const base = (slug || name || '').trim().toLowerCase();
  return base
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function validatePlanPayload(body, isPartial = false) {
  const data = {};

  if (!isPartial || body.name !== undefined) {
    if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
      throw new AppError(400, 'Plan name must be at least 2 characters', 'VALIDATION_ERROR');
    }
    data.name = body.name.trim();
  }

  if (!isPartial || body.slug !== undefined || body.name !== undefined) {
    const computedSlug = normalizeSlug(body.name, body.slug);
    if (computedSlug) {
      data.slug = computedSlug;
    } else if (!isPartial) {
      throw new AppError(400, 'Valid plan slug is required', 'VALIDATION_ERROR');
    }
  }

  if (!isPartial || body.durationMonths !== undefined) {
    const months = Number(body.durationMonths);
    if (!Number.isInteger(months) || months < 1) {
      throw new AppError(400, 'durationMonths must be a positive integer', 'VALIDATION_ERROR');
    }
    data.durationMonths = months;
  }

  if (!isPartial || body.durationDays !== undefined) {
    const days = Number(body.durationDays);
    if (!Number.isInteger(days) || days < 1) {
      throw new AppError(400, 'durationDays must be a positive integer', 'VALIDATION_ERROR');
    }
    data.durationDays = days;
  }

  if (!isPartial || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 1) {
      throw new AppError(400, 'price must be at least 1', 'VALIDATION_ERROR');
    }
    data.price = Math.round(price);
  }

  if (!isPartial || body.description !== undefined) {
    if (!body.description || typeof body.description !== 'string' || !body.description.trim()) {
      throw new AppError(400, 'Plan description is required', 'VALIDATION_ERROR');
    }
    data.description = body.description.trim();
  }

  if (body.features !== undefined) {
    if (!Array.isArray(body.features)) {
      throw new AppError(400, 'features must be an array of strings', 'VALIDATION_ERROR');
    }
    data.features = body.features
      .map((f) => String(f).trim())
      .filter(Boolean);
  }

  if (body.isPopular !== undefined) {
    data.isPopular = Boolean(body.isPopular);
  }

  if (body.isActive !== undefined) {
    data.isActive = Boolean(body.isActive);
  }

  return data;
}

export const getPublicPlans = asyncHandler(async (_req, res) => {
  const plans = await Plan.find({ isActive: true }).sort({ durationMonths: 1, price: 1 });
  res.status(200).json({
    success: true,
    message: 'Active membership plans retrieved',
    data: { plans },
  });
});

export const getPublicPlanById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id)
    ? { _id: id, isActive: true }
    : { slug: id.toLowerCase(), isActive: true };

  const plan = await Plan.findOne(query);
  if (!plan) {
    throw new AppError(404, 'Membership plan not found or inactive', 'PLAN_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Membership plan retrieved',
    data: { plan },
  });
});

export const getAdminPlans = asyncHandler(async (_req, res) => {
  const plans = await Plan.find().sort({ durationMonths: 1, createdAt: 1 });
  res.status(200).json({
    success: true,
    message: 'All membership plans retrieved',
    data: { plans },
  });
});

export const createPlan = asyncHandler(async (req, res) => {
  const payload = validatePlanPayload(req.body || {}, false);

  const existing = await Plan.findOne({
    $or: [{ slug: payload.slug }, { name: payload.name }],
  });
  if (existing) {
    throw new AppError(409, 'A plan with this name or slug already exists', 'DUPLICATE_PLAN');
  }

  const plan = await Plan.create(payload);
  res.status(201).json({
    success: true,
    message: 'Membership plan created successfully',
    data: { plan },
  });
});

export const updatePlan = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid plan ID', 'INVALID_ID');
  }

  const updates = validatePlanPayload(req.body || {}, true);
  if (Object.keys(updates).length === 0) {
    throw new AppError(400, 'No valid plan fields provided', 'VALIDATION_ERROR');
  }

  const plan = await Plan.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  if (!plan) {
    throw new AppError(404, 'Membership plan not found', 'PLAN_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Membership plan updated successfully',
    data: { plan },
  });
});

export const togglePlanStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid plan ID', 'INVALID_ID');
  }

  const plan = await Plan.findById(id);
  if (!plan) {
    throw new AppError(404, 'Membership plan not found', 'PLAN_NOT_FOUND');
  }

  const nextStatus =
    typeof req.body?.isActive === 'boolean' ? req.body.isActive : !plan.isActive;
  plan.isActive = nextStatus;
  await plan.save();

  res.status(200).json({
    success: true,
    message: `Plan ${plan.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { plan },
  });
});

export const deletePlan = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid plan ID', 'INVALID_ID');
  }

  const plan = await Plan.findById(id);
  if (!plan) {
    throw new AppError(404, 'Membership plan not found', 'PLAN_NOT_FOUND');
  }

  const [hasOrders, hasMemberships] = await Promise.all([
    OrderPayment.exists({ planId: plan._id }),
    Membership.exists({ planId: plan._id }),
  ]);

  if (hasOrders || hasMemberships) {
    plan.isActive = false;
    await plan.save();
    return res.status(200).json({
      success: true,
      message: 'Plan has purchase history and was deactivated instead of deleted',
      data: { plan, softDeleted: true },
    });
  }

  await plan.deleteOne();
  return res.status(200).json({
    success: true,
    message: 'Membership plan deleted successfully',
    data: { softDeleted: false },
  });
});
