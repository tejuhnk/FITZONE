import mongoose from 'mongoose';
import env from '../config/env.js';
import { getRazorpayClient } from '../config/razorpay.js';
import Plan from '../models/Plan.js';
import OrderPayment from '../models/OrderPayment.js';
import AppError from '../utils/AppError.js';
import { calculatePlanPricing } from '../utils/taxHelper.js';
import {
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from '../utils/cryptoHelper.js';
import { activateFromOrder } from './membershipService.js';

export async function createOrderForUser(user, planId, razorpaySdk = getRazorpayClient()) {
  if (!mongoose.isValidObjectId(planId)) {
    throw new AppError(400, 'Invalid membership plan ID', 'INVALID_ID');
  }

  const plan = await Plan.findOne({ _id: planId, isActive: true });
  if (!plan) {
    throw new AppError(404, 'Membership plan not found or inactive', 'PLAN_NOT_FOUND');
  }

  const pricing = calculatePlanPricing(plan.price);
  const receipt = `fz_${Date.now().toString(36)}_${user._id.toString().slice(-6)}`;

  const rzpOrder = await razorpaySdk.orders.create({
    amount: pricing.amountInPaise,
    currency: 'INR',
    receipt,
  });

  const planSnapshot = {
    name: plan.name,
    slug: plan.slug,
    durationMonths: plan.durationMonths,
    durationDays: plan.durationDays,
    basePrice: pricing.basePrice,
    taxRatePercent: pricing.taxRatePercent,
    taxAmount: pricing.taxAmount,
    totalAmount: pricing.totalAmount,
  };

  const order = await OrderPayment.create({
    userId: user._id,
    planId: plan._id,
    planSnapshot,
    razorpayOrderId: rzpOrder.id,
    amount: pricing.amountInPaise,
    currency: 'INR',
    status: 'created',
  });

  return {
    orderId: order._id,
    razorpayOrderId: order.razorpayOrderId,
    amount: order.amount,
    currency: order.currency,
    keyId: env.razorpayKeyId,
    planSnapshot,
    prefill: {
      name: user.name,
      email: user.email,
      contact: user.phone,
    },
  };
}

export async function verifyPaymentForUser(
  userId,
  { razorpay_order_id, razorpay_payment_id, razorpay_signature },
  secret = env.razorpayKeySecret
) {
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new AppError(400, 'Missing Razorpay verification parameters', 'VALIDATION_ERROR');
  }
  if (!secret) {
    throw new AppError(503, 'Razorpay secret is not configured', 'PAYMENT_GATEWAY_NOT_CONFIGURED');
  }

  const order = await OrderPayment.findOne({ razorpayOrderId: razorpay_order_id });
  if (!order) {
    throw new AppError(404, 'Payment order not found', 'ORDER_NOT_FOUND');
  }

  if (order.userId.toString() !== userId.toString()) {
    throw new AppError(403, 'You are not authorized to verify this order', 'FORBIDDEN');
  }

  const isValid = verifyRazorpaySignature(
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    secret
  );
  if (!isValid) {
    throw new AppError(400, 'Invalid payment signature', 'INVALID_SIGNATURE');
  }

  const updatedOrder = await OrderPayment.findOneAndUpdate(
    { razorpayOrderId: razorpay_order_id, status: 'created' },
    {
      $set: {
        status: 'paid',
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        verifiedVia: 'verify_api',
        paidAt: new Date(),
      },
    },
    { new: true }
  );

  const effectiveOrder = updatedOrder || order;
  const { membership, alreadyExisted } = await activateFromOrder(effectiveOrder);

  return {
    paymentStatus: effectiveOrder.status,
    membership,
    alreadyProcessed: !updatedOrder || alreadyExisted,
  };
}

export async function recordPaymentFailure(userId, { razorpay_order_id, reason }) {
  if (!razorpay_order_id) {
    throw new AppError(400, 'razorpay_order_id is required', 'VALIDATION_ERROR');
  }

  const order = await OrderPayment.findOneAndUpdate(
    { razorpayOrderId: razorpay_order_id, userId, status: 'created' },
    {
      $set: {
        status: 'failed',
        failureReason: reason ? String(reason).slice(0, 300) : 'Payment failed or cancelled',
      },
    },
    { new: true }
  );

  return { updated: Boolean(order) };
}

export async function handleWebhookEvent(
  rawBodyBuffer,
  signature,
  webhookSecret = env.razorpayWebhookSecret
) {
  if (!webhookSecret) {
    throw new AppError(503, 'Razorpay webhook secret is not configured', 'WEBHOOK_NOT_CONFIGURED');
  }

  if (!verifyWebhookSignature(rawBodyBuffer, signature, webhookSecret)) {
    throw new AppError(400, 'Invalid webhook signature', 'INVALID_WEBHOOK_SIGNATURE');
  }

  const payload = JSON.parse(rawBodyBuffer.toString('utf8'));
  const event = payload?.event;
  const paymentEntity = payload?.payload?.payment?.entity;
  const rzpOrderId = paymentEntity?.order_id || payload?.payload?.order?.entity?.id;

  if (!rzpOrderId) {
    return { received: true, ignored: true };
  }

  if (event === 'payment.captured' || event === 'order.paid') {
    const rzpPaymentId = paymentEntity?.id || null;
    const updatedOrder = await OrderPayment.findOneAndUpdate(
      { razorpayOrderId: rzpOrderId, status: { $in: ['created', 'failed'] } },
      {
        $set: {
          status: 'paid',
          razorpayPaymentId: rzpPaymentId,
          verifiedVia: 'webhook',
          paidAt: new Date(),
        },
      },
      { new: true }
    );

    const order = updatedOrder || (await OrderPayment.findOne({ razorpayOrderId: rzpOrderId }));
    if (order && order.status === 'paid') {
      await activateFromOrder(order);
    }
  } else if (event === 'payment.failed') {
    await OrderPayment.findOneAndUpdate(
      { razorpayOrderId: rzpOrderId, status: 'created' },
      {
        $set: {
          status: 'failed',
          failureReason: paymentEntity?.error_description || 'Payment failed',
        },
      }
    );
  }

  return { received: true };
}
