export const toPaisa = (amount: number): number => {
  if (!Number.isSafeInteger(amount) || amount < 0) throw new Error('Invalid money amount');
  return amount;
};

export const allocateInteger = (total: number, weights: number[]): number[] => {
  if (!Number.isSafeInteger(total) || total < 0) throw new Error('Invalid allocation total');
  if (weights.length === 0) return [];
  if (weights.some((weight) => !Number.isSafeInteger(weight) || weight < 0)) {
    throw new Error('Invalid allocation weight');
  }
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  if (weightSum === 0) return weights.map(() => 0);
  const totalBig = BigInt(total);
  const weightSumBig = BigInt(weightSum);
  const base = weights.map((weight) => Number((totalBig * BigInt(weight)) / weightSumBig));
  let remainder = total - base.reduce((sum, amount) => sum + amount, 0);
  const remainders = weights
    .map((weight, index) => {
      const remainderValue = (totalBig * BigInt(weight)) % weightSumBig;
      return { index, remainder: remainderValue };
    })
    .sort((a, b) => (a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1));

  for (const item of remainders) {
    if (remainder === 0) break;
    base[item.index] += 1;
    remainder -= 1;
  }
  return base;
};
