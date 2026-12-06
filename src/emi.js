// Pure EMI logic, kept separate from the UI so it can be unit tested.

export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, // ₹1,000 – ₹10 crore
  rate: { min: 0, max: 50 }, // annual % (0% allowed: interest-free loans)
  tenure: { min: 1, max: 480 }, // months (up to 40 years)
};

/**
 * Validate raw form strings. Returns { values, errors } where values are
 * numbers (tenure in months) and errors maps field -> message.
 */
export function validate({ amount, rate, tenure, tenureUnit = 'years' }) {
  const errors = {};
  const values = {};

  const num = (s) => (String(s).trim() === '' ? NaN : Number(s));

  const a = num(amount);
  if (Number.isNaN(a)) errors.amount = 'Enter a loan amount.';
  else if (a < LIMITS.amount.min) errors.amount = `Minimum amount is ₹${LIMITS.amount.min.toLocaleString('en-IN')}.`;
  else if (a > LIMITS.amount.max) errors.amount = 'Maximum amount is ₹10 crore.';
  else values.amount = a;

  const r = num(rate);
  if (Number.isNaN(r)) errors.rate = 'Enter an interest rate.';
  else if (r < LIMITS.rate.min) errors.rate = 'Interest rate cannot be negative.';
  else if (r > LIMITS.rate.max) errors.rate = `Interest rate must be at most ${LIMITS.rate.max}%.`;
  else values.rate = r;

  const t = num(tenure);
  const months = tenureUnit === 'years' ? t * 12 : t;
  if (Number.isNaN(t)) errors.tenure = 'Enter a tenure.';
  else if (!Number.isInteger(months)) errors.tenure = 'Tenure must be a whole number of months.';
  else if (months < LIMITS.tenure.min) errors.tenure = 'Tenure must be at least 1 month.';
  else if (months > LIMITS.tenure.max) errors.tenure = 'Tenure can be at most 40 years (480 months).';
  else values.tenure = months;

  return { values, errors };
}

/**
 * Reducing-balance EMI: EMI = P * r * (1+r)^n / ((1+r)^n - 1),
 * r = monthly rate, n = months. Handles r = 0 as P / n.
 */
export function calculateEmi(principal, annualRatePct, months) {
  const r = annualRatePct / 12 / 100;
  const emi = r === 0
    ? principal / months
    : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return {
    emi,
    totalPayment,
    totalInterest: totalPayment - principal,
  };
}

export const formatINR = (n) =>
  '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
