import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import { monthBounds } from '../../shared/date.js';

export const monthlyReport = async (monthKey: string) => {
  const month = await prisma.messMonth.findUnique({ where: { monthKey }, include: { settlements: true } });
  if (!month) throw new AppError(404, 'Monthly report not found');
  return month;
};
export const memberReport = async (memberId: string, monthKey?: string) => {
  if (!await prisma.member.findUnique({ where: { id: memberId } })) throw new AppError(404, 'Member not found');
  const bounds = monthKey ? monthBounds(monthKey) : null;
  const [deposits, meals, bazar, shares] = await Promise.all([
    prisma.deposit.findMany({ where: { memberId, ...(bounds ? { depositDate: { gte: bounds.start, lt: bounds.end } } : {}) } }),
    prisma.mealRecord.findMany({ where: { memberId, ...(bounds ? { date: { gte: bounds.start, lt: bounds.end } } : {}) } }),
    prisma.bazarEntry.findMany({ where: { paidByMemberId: memberId, ...(bounds ? { purchaseDate: { gte: bounds.start, lt: bounds.end } } : {}) } }),
    prisma.expenseShare.findMany({ where: { memberId, ...(bounds ? { expense: { expenseDate: { gte: bounds.start, lt: bounds.end } } } : {}) } }),
  ]);
  return { memberId, deposits, meals, bazar, expenseShares: shares };
};
export const bazarReport = async (monthKey?: string) => {
  const bounds = monthKey ? monthBounds(monthKey) : null;
  const items = await prisma.bazarEntry.findMany({ where: bounds ? { purchaseDate: { gte: bounds.start, lt: bounds.end } } : {}, orderBy: { purchaseDate: 'desc' } });
  return { totalPaisa: items.reduce((sum, item) => sum + item.amountPaisa, 0), items };
};
export const expenseReport = async (monthKey?: string) => {
  const bounds = monthKey ? monthBounds(monthKey) : null;
  const items = await prisma.expense.findMany({ where: bounds ? { expenseDate: { gte: bounds.start, lt: bounds.end } } : {}, include: { shares: true }, orderBy: { expenseDate: 'desc' } });
  return { totalPaisa: items.reduce((sum, item) => sum + item.amountPaisa, 0), items };
};
export const balancesReport = async (monthKey?: string) => {
  const key = monthKey ?? (await prisma.messMonth.findMany({ orderBy: { monthKey: 'desc' }, take: 1 })) [0]?.monthKey;
  if (!key) return { monthKey: null, balances: [] };
  const month = await prisma.messMonth.findUnique({ where: { monthKey: key }, include: { settlements: true } });
  return { monthKey: key, balances: month?.settlements ?? [] };
};
