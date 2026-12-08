/**
 * Calculates parcel charge according to SwiftParcel tariff rules:
 * Base ₹50 + ₹20/kg, multiplied by 1.5 for express, rounded to nearest rupee.
 */
const computeParcelCharge = (weightKg, serviceType = 'standard') => {
  const baseAmount = 50 + 20 * Number(weightKg);
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(baseAmount * multiplier);
};

const generateTrackingId = () => {
  const timestampPart = Date.now().toString().slice(-8);
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${timestampPart}${randomDigits}`;
};

module.exports = {
  computeParcelCharge,
  generateTrackingId,
};
