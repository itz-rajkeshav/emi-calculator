import { describe, it, expect } from 'vitest';
import { calculateEmi, validate } from './emi.js';

describe('calculateEmi', () => {
  it('matches the standard reducing-balance formula', () => {
    // ₹5,00,000 at 10.5% for 60 months -> ₹10,746.95/month (matches bank EMI calculators)
    const { emi, totalInterest } = calculateEmi(500000, 10.5, 60);
    expect(emi).toBeCloseTo(10746.95, 2);
    expect(totalInterest).toBeCloseTo(144817.01, 1);
  });

  it('handles a 0% interest rate', () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });
});

describe('validate', () => {
  it('converts years to months', () => {
    const { values, errors } = validate({ amount: '100000', rate: '9', tenure: '2', tenureUnit: 'years' });
    expect(errors).toEqual({});
    expect(values.tenure).toBe(24);
  });

  it('rejects empty, negative and out-of-range input', () => {
    const { errors } = validate({ amount: '', rate: '-1', tenure: '0', tenureUnit: 'months' });
    expect(errors.amount).toBeTruthy();
    expect(errors.rate).toBeTruthy();
    expect(errors.tenure).toBeTruthy();
  });

  it('rejects fractional months', () => {
    const { errors } = validate({ amount: '100000', rate: '9', tenure: '1.5', tenureUnit: 'months' });
    expect(errors.tenure).toMatch(/whole number/);
  });
});
