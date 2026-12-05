import mongoose from 'mongoose';

const planSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true },
    durationMonths: { type: Number, required: true },
    durationDays: { type: Number, required: true },
    basePrice: { type: Number, required: true },
    taxRatePercent: { type: Number, required: true, default: 0 },
    taxAmount: { type: Number, required: true, default: 0 },
    totalAmount: { type: Number, required: true },
  },
  { _id: false }
);

const orderPaymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan',
      required: [true, 'Plan reference is required'],
    },
    planSnapshot: {
      type: planSnapshotSchema,
      required: [true, 'Plan snapshot is required'],
    },
    razorpayOrderId: {
      type: String,
      required: [true, 'Razorpay Order ID is required'],
      unique: true,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      default: null,
      trim: true,
    },
    razorpaySignature: {
      type: String,
      default: null,
    },
    amount: {
      type: Number,
      required: [true, 'Order amount in paise is required'],
      min: [100, 'Amount must be at least 100 paise'],
    },
    currency: {
      type: String,
      enum: ['INR'],
      default: 'INR',
    },
    status: {
      type: String,
      enum: {
        values: ['created', 'paid', 'failed'],
        message: 'Invalid order payment status',
      },
      default: 'created',
    },
    verifiedVia: {
      type: String,
      enum: ['verify_api', 'webhook', null],
      default: null,
    },
    failureReason: {
      type: String,
      default: null,
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

orderPaymentSchema.index(
  { razorpayPaymentId: 1 },
  {
    unique: true,
    partialFilterExpression: { razorpayPaymentId: { $type: 'string' } },
  }
);
orderPaymentSchema.index({ userId: 1, createdAt: -1 });
orderPaymentSchema.index({ status: 1, paidAt: -1 });

const OrderPayment = mongoose.model('OrderPayment', orderPaymentSchema);
export default OrderPayment;
