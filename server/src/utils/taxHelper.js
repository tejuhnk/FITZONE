import env from '../config/env.js';

export function calculatePlanPricing(planPrice) {
  const numericPrice = Math.round(Number(planPrice));
  if (!env.taxEnabled || env.gstRatePercent <= 0) {
    return {
      basePrice: numericPrice,
      taxRatePercent: 0,
      taxAmount: 0,
      totalAmount: numericPrice,
      amountInPaise: numericPrice * 100,
    };
  }

  const rate = env.gstRatePercent;
  if (env.taxInclusive) {
    const totalAmount = numericPrice;
    const taxAmount = Math.round((totalAmount * rate) / (100 + rate));
    const basePrice = totalAmount - taxAmount;
    return {
      basePrice,
      taxRatePercent: rate,
      taxAmount,
      totalAmount,
      amountInPaise: totalAmount * 100,
    };
  }

  const basePrice = numericPrice;
  const taxAmount = Math.round((basePrice * rate) / 100);
  const totalAmount = basePrice + taxAmount;
  return {
    basePrice,
    taxRatePercent: rate,
    taxAmount,
    totalAmount,
    amountInPaise: totalAmount * 100,
  };
}
