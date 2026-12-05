import mongoose from 'mongoose';

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Plan name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Plan slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    durationMonths: {
      type: Number,
      required: [true, 'Duration in months is required'],
      min: [1, 'Duration months must be at least 1'],
    },
    durationDays: {
      type: Number,
      required: [true, 'Duration in days is required'],
      min: [1, 'Duration days must be at least 1'],
    },
    price: {
      type: Number,
      required: [true, 'Plan price is required'],
      min: [1, 'Plan price must be at least 1'],
    },
    currency: {
      type: String,
      enum: ['INR'],
      default: 'INR',
    },
    description: {
      type: String,
      required: [true, 'Plan description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    features: {
      type: [String],
      default: [],
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

planSchema.index({ isActive: 1, durationMonths: 1 });

const Plan = mongoose.model('Plan', planSchema);
export default Plan;
