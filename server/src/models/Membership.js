import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema(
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
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OrderPayment',
      required: [true, 'Order reference is required'],
      unique: true,
    },
    planName: {
      type: String,
      required: [true, 'Plan name is required'],
      trim: true,
    },
    durationDays: {
      type: Number,
      required: [true, 'Duration in days is required'],
      min: [1, 'Duration days must be at least 1'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['scheduled', 'active', 'expired', 'cancelled'],
        message: 'Invalid membership status',
      },
      default: 'active',
    },
    notes: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

membershipSchema.index({ userId: 1, status: 1, endDate: -1 });
membershipSchema.index({ status: 1, endDate: 1 });

const Membership = mongoose.model('Membership', membershipSchema);
export default Membership;
