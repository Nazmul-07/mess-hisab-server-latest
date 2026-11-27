import { describe, expect, it } from 'vitest';
import { allocateInteger } from '../src/shared/money.js';

describe('financial allocation', () => {
  it('uses deterministic remainder distribution', () => {
    expect(allocateInteger(100, [1, 1, 1])).toEqual([34, 33, 33]);
  });

  it('allocates no money when weights are zero', () => {
    expect(allocateInteger(100, [0, 0])).toEqual([0, 0]);
  });

  it('preserves the exact allocation total', () => {
    const weights = [2, 1, 1];
    const allocations = allocateInteger(10001, weights);
    expect(allocations.reduce((sum, amount) => sum + amount, 0)).toBe(10001);
  });

  it('supports half-meal ratios', () => {
    expect(allocateInteger(10000, [1, 1])).toEqual([5000, 5000]);
  });
});
