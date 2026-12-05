import asyncHandler from '../utils/asyncHandler.js';
import OrderPayment from '../models/OrderPayment.js';
import {
  createOrderForUser,
  verifyPaymentForUser,
  recordPaymentFailure,
  handleWebhookEvent,
} from '../services/paymentService.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { planId } = req.body || {};
  const data = await createOrderForUser(req.user, planId);
  res.status(201).json({
    success: true,
    message: 'Razorpay order created successfully',
    data,
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const result = await verifyPaymentForUser(req.user._id, req.body || {});
  res.status(200).json({
    success: true,
    message: result.alreadyProcessed
      ? 'Payment already verified and membership active'
      : 'Payment verified and membership activated',
    data: result,
  });
});

export const reportFailure = asyncHandler(async (req, res) => {
  const result = await recordPaymentFailure(req.user._id, req.body || {});
  res.status(200).json({
    success: true,
    message: 'Payment failure recorded',
    data: result,
  });
});

export const webhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const result = await handleWebhookEvent(req.body, signature);
  res.status(200).json({
    success: true,
    ...result,
  });
});

export const getMyPaymentHistory = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    OrderPayment.find({ userId: req.user._id })
      .select(
        'razorpayOrderId razorpayPaymentId planSnapshot amount currency status failureReason paidAt createdAt'
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    OrderPayment.countDocuments({ userId: req.user._id }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Payment history retrieved',
    data: { payments: docs },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});
