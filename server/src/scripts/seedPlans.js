import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import '../config/env.js';
import { connectDB } from '../config/db.js';
import Plan from '../models/Plan.js';

const DEFAULT_PLANS = [
  {
    name: 'Monthly',
    slug: 'monthly',
    durationMonths: 1,
    durationDays: 30,
    price: Number(process.env.SEED_MONTHLY_PRICE) || 1999,
    description: 'Flexible 1-month access to all strength and cardio zones.',
    features: [
      'Full Gym Access',
      'Cardio & Strength Zones',
      'Locker & Shower Facilities',
    ],
    isPopular: false,
    isActive: true,
  },
  {
    name: 'Half-Yearly',
    slug: 'half-yearly',
    durationMonths: 6,
    durationDays: 180,
    price: Number(process.env.SEED_HALF_YEARLY_PRICE) || 9999,
    description: 'Extended 6-month commitment for consistent progression.',
    features: [
      'All Monthly Features',
      'Extended 6-Month Access',
      'Flexible Training Schedule',
    ],
    isPopular: false,
    isActive: true,
  },
  {
    name: 'Annual',
    slug: 'annual',
    durationMonths: 12,
    durationDays: 365,
    price: Number(process.env.SEED_ANNUAL_PRICE) || 16999,
    description: 'Full-year uninterrupted access with priority member support.',
    features: [
      'All Half-Yearly Features',
      'Full-Year Uninterrupted Access',
      'Priority Trainer & Member Support',
    ],
    isPopular: true,
    isActive: true,
  },
];

export async function seedPlans() {
  let createdCount = 0;

  for (const planData of DEFAULT_PLANS) {
    const result = await Plan.findOneAndUpdate(
      { slug: planData.slug },
      { $setOnInsert: planData },
      { upsert: true, new: true, rawResult: true }
    );
    if (!result.lastErrorObject?.updatedExisting) {
      createdCount += 1;
    }
  }

  console.log(`[Seed] Plans seed complete. Newly inserted: ${createdCount}`);
  return createdCount;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  connectDB()
    .then(() => seedPlans())
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error('[Seed] Failed:', err.message);
      process.exit(1);
    });
}
