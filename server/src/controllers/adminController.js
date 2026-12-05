import mongoose from 'mongoose';
import User from '../models/User.js';
import Membership from '../models/Membership.js';
import OrderPayment from '../models/OrderPayment.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function computeEffectiveStatus(membership, now = new Date()) {
  if (membership.status === 'cancelled') return 'cancelled';
  if (membership.endDate <= now) return 'expired';
  if (membership.startDate > now) return 'scheduled';
  return 'active';
}

export const getAdminStats = asyncHandler(async (_req, res) => {
  const now = new Date();

  const [
    totalMembers,
    activeMemberships,
    scheduledMemberships,
    expiredMemberships,
    revenueAgg,
    recentRegistrations,
    recentTransactions,
  ] = await Promise.all([
    User.countDocuments({ role: 'member' }),
    Membership.countDocuments({
      status: { $in: ['active', 'scheduled'] },
      startDate: { $lte: now },
      endDate: { $gt: now },
    }),
    Membership.countDocuments({
      status: 'scheduled',
      startDate: { $gt: now },
    }),
    Membership.countDocuments({
      $or: [
        { status: 'expired' },
        { status: { $in: ['active', 'scheduled'] }, endDate: { $lte: now } },
      ],
    }),
    OrderPayment.aggregate([
      { $match: { status: 'paid' } },
      {
        $group: {
          _id: null,
          totalPaise: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]),
    User.find({ role: 'member' })
      .select('memberCode name email isActive createdAt')
      .sort({ createdAt: -1 })
      .limit(5),
    OrderPayment.find()
      .select('razorpayOrderId razorpayPaymentId planSnapshot amount status paidAt createdAt')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const paidStats = revenueAgg[0] || { totalPaise: 0, count: 0 };

  res.status(200).json({
    success: true,
    message: 'Admin statistics retrieved',
    data: {
      stats: {
        totalMembers,
        activeMemberships,
        scheduledMemberships,
        expiredMemberships,
        successfulPaymentsCount: paidStats.count,
        totalRevenue: Math.round(paidStats.totalPaise / 100),
      },
      recentRegistrations,
      recentTransactions,
    },
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const skip = (page - 1) * limit;
  const search = (req.query.search || '').trim();

  const filter = {};
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { memberCode: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('memberCode name email phone role isActive createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message: 'Users retrieved',
    data: { users },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

export const updateAdminUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid user ID', 'INVALID_ID');
  }

  if (req.user._id.toString() === id) {
    throw new AppError(400, 'You cannot change your own account status', 'SELF_MODIFICATION_BLOCKED');
  }

  const { isActive } = req.body || {};
  if (typeof isActive !== 'boolean') {
    throw new AppError(400, 'isActive boolean is required', 'VALIDATION_ERROR');
  }

  const user = await User.findByIdAndUpdate(
    id,
    { isActive },
    { new: true }
  ).select('memberCode name email phone role isActive createdAt');

  if (!user) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'suspended'} successfully`,
    data: { user },
  });
});

export const getAdminMemberships = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const skip = (page - 1) * limit;
  const statusFilter = (req.query.status || '').trim();
  const search = (req.query.search || '').trim();
  const now = new Date();

  const filter = {};
  if (statusFilter === 'active') {
    filter.status = { $in: ['active', 'scheduled'] };
    filter.startDate = { $lte: now };
    filter.endDate = { $gt: now };
  } else if (statusFilter === 'scheduled') {
    filter.status = 'scheduled';
    filter.startDate = { $gt: now };
  } else if (statusFilter === 'expired') {
    filter.$or = [
      { status: 'expired' },
      { status: { $in: ['active', 'scheduled'] }, endDate: { $lte: now } },
    ];
  } else if (statusFilter === 'cancelled') {
    filter.status = 'cancelled';
  }

  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    const matchingUsers = await User.find({ $or: [{ name: rx }, { email: rx }] }).select('_id');
    const userIds = matchingUsers.map((u) => u._id);
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [{ planName: rx }, { userId: { $in: userIds } }],
    });
  }

  const [docs, total] = await Promise.all([
    Membership.find(filter)
      .populate('userId', 'memberCode name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Membership.countDocuments(filter),
  ]);

  const memberships = docs.map((m) => ({
    id: m._id,
    user: m.userId,
    planName: m.planName,
    durationDays: m.durationDays,
    startDate: m.startDate,
    endDate: m.endDate,
    status: computeEffectiveStatus(m, now),
    createdAt: m.createdAt,
  }));

  res.status(200).json({
    success: true,
    message: 'Memberships retrieved',
    data: { memberships },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

export const getAdminPayments = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const skip = (page - 1) * limit;
  const statusFilter = (req.query.status || '').trim();
  const search = (req.query.search || '').trim();

  const filter = {};
  if (['created', 'paid', 'failed'].includes(statusFilter)) {
    filter.status = statusFilter;
  }

  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    const matchingUsers = await User.find({ $or: [{ name: rx }, { email: rx }] }).select('_id');
    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [
      { razorpayOrderId: rx },
      { razorpayPaymentId: rx },
      { userId: { $in: userIds } },
    ];
  }

  const [payments, total] = await Promise.all([
    OrderPayment.find(filter)
      .populate('userId', 'memberCode name email')
      .select('userId razorpayOrderId razorpayPaymentId planSnapshot amount currency status verifiedVia failureReason paidAt createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    OrderPayment.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message: 'Payment records retrieved',
    data: { payments },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});
