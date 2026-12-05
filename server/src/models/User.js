import crypto from 'node:crypto';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    memberCode: {
      type: String,
      required: [true, 'Member code is required'],
      unique: true,
      trim: true,
      match: [/^FZ-[A-Z0-9]{4,}$/, 'Member code must follow FZ-XXXX format'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['member', 'admin'],
        message: 'Role must be either member or admin',
      },
      default: 'member',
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

userSchema.pre('validate', async function generateMemberCode(next) {
  if (this.memberCode) {
    return next();
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const num = crypto.randomInt(1000, 10000);
    const candidate = `FZ-${num}`;
    const exists = await this.constructor.exists({ memberCode: candidate });
    if (!exists) {
      this.memberCode = candidate;
      return next();
    }
  }

  // Fallback with 6-character alphanumeric suffix if 4-digit space is saturated
  this.memberCode = `FZ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  return next();
});

userSchema.index({ role: 1, createdAt: -1 });
userSchema.index({ isActive: 1 });

const User = mongoose.model('User', userSchema);
export default User;
