import Membership from '../models/Membership.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Activates or schedules a membership from a verified, paid OrderPayment.
 * Enforces 1-to-1 idempotency via orderId and sequential non-overlapping renewals.
 */
export async function activateFromOrder(order) {
  const existingForOrder = await Membership.findOne({ orderId: order._id });
  if (existingForOrder) {
    return { membership: existingForOrder, alreadyExisted: true };
  }

  const now = new Date();
  const latestActiveOrScheduled = await Membership.findOne({
    userId: order.userId,
    status: { $in: ['active', 'scheduled'] },
    endDate: { $gt: now },
  }).sort({ endDate: -1 });

  const startDate = latestActiveOrScheduled ? latestActiveOrScheduled.endDate : now;
  const status = latestActiveOrScheduled ? 'scheduled' : 'active';
  const durationDays = order.planSnapshot.durationDays;
  const endDate = new Date(startDate.getTime() + durationDays * MS_PER_DAY);

  try {
    const membership = await Membership.create({
      userId: order.userId,
      planId: order.planId,
      orderId: order._id,
      planName: order.planSnapshot.name,
      durationDays,
      startDate,
      endDate,
      status,
    });
    return { membership, alreadyExisted: false };
  } catch (err) {
    // Handle concurrent duplicate creation gracefully
    if (err.code === 11000) {
      const concurrent = await Membership.findOne({ orderId: order._id });
      if (concurrent) {
        return { membership: concurrent, alreadyExisted: true };
      }
    }
    throw err;
  }
}
