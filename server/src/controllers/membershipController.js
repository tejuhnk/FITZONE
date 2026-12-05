import Membership from '../models/Membership.js';
import asyncHandler from '../utils/asyncHandler.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function computeEffectiveStatus(membership, now = new Date()) {
  if (membership.status === 'cancelled') return 'cancelled';
  if (membership.endDate <= now) return 'expired';
  if (membership.startDate > now) return 'scheduled';
  return 'active';
}

export const getCurrentMembership = asyncHandler(async (req, res) => {
  const now = new Date();

  const activeMembership = await Membership.findOne({
    userId: req.user._id,
    status: { $in: ['active', 'scheduled'] },
    startDate: { $lte: now },
    endDate: { $gt: now },
  }).sort({ endDate: -1 });

  let current = null;
  if (activeMembership) {
    if (activeMembership.status === 'scheduled') {
      activeMembership.status = 'active';
      await activeMembership.save();
    }
    const remainingDays = Math.max(
      0,
      Math.ceil((activeMembership.endDate.getTime() - now.getTime()) / MS_PER_DAY)
    );
    const totalDays = activeMembership.durationDays || 1;
    const elapsedDays = Math.max(0, totalDays - remainingDays);
    const progressPercent = Math.min(100, Math.round((elapsedDays / totalDays) * 100));

    current = {
      id: activeMembership._id,
      planId: activeMembership.planId,
      planName: activeMembership.planName,
      durationDays: activeMembership.durationDays,
      startDate: activeMembership.startDate,
      endDate: activeMembership.endDate,
      status: 'active',
      remainingDays,
      progressPercent,
    };
  }

  const upcomingDocs = await Membership.find({
    userId: req.user._id,
    status: 'scheduled',
    startDate: { $gt: now },
  }).sort({ startDate: 1 });

  const upcoming = upcomingDocs.map((m) => ({
    id: m._id,
    planId: m.planId,
    planName: m.planName,
    durationDays: m.durationDays,
    startDate: m.startDate,
    endDate: m.endDate,
    status: 'scheduled',
  }));

  res.status(200).json({
    success: true,
    message: 'Current membership status retrieved',
    data: { current, upcoming },
  });
});

export const getMembershipHistory = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;
  const now = new Date();

  const [docs, total] = await Promise.all([
    Membership.find({ userId: req.user._id })
      .sort({ startDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Membership.countDocuments({ userId: req.user._id }),
  ]);

  const memberships = docs.map((m) => ({
    id: m._id,
    planId: m.planId,
    planName: m.planName,
    durationDays: m.durationDays,
    startDate: m.startDate,
    endDate: m.endDate,
    status: computeEffectiveStatus(m, now),
    createdAt: m.createdAt,
  }));

  res.status(200).json({
    success: true,
    message: 'Membership history retrieved',
    data: { memberships },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});
