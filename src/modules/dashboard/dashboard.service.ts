import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import { currentMonthKey, monthBounds } from '../../shared/date.js';

export const managerDashboard = async () => {
  const bounds = monthBounds(currentMonthKey());
  const [activeMembers, bazar, meals, deposits, expenses, month] = await Promise.all([
    prisma.member.count({ where: { status: 'ACTIVE' } }),
    prisma.bazarEntry.findMany({ where: { purchaseDate: { gte: bounds.start, lt: bounds.end } } }),
    prisma.mealRecord.findMany({ where: { date: { gte: bounds.start, lt: bounds.end } } }),
    prisma.deposit.findMany({ where: { depositDate: { gte: bounds.start, lt: bounds.end } } }),
    prisma.expense.findMany({ where: { expenseDate: { gte: bounds.start, lt: bounds.end } } }),
    prisma.messMonth.findUnique({ where: { monthKey: currentMonthKey() }, include: { settlements: true } }),
  ]);
  const bazarCost = bazar.reduce((sum, item) => sum + item.amountPaisa, 0);
  const totalMeals = meals.reduce((sum, item) => sum + item.quantityUnits, 0);
  const totalDeposits = deposits.reduce((sum, item) => sum + item.amountPaisa, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amountPaisa, 0);
  return {
    totalActiveMembers: activeMembers,
    currentMonthBazarCostPaisa: bazarCost,
    totalMeals,
    mealRate: totalMeals ? { numeratorPaisa: bazarCost, denominatorUnits: totalMeals } : { numeratorPaisa: 0, denominatorUnits: 0 },
    totalDepositsPaisa: totalDeposits,
    totalExpensesPaisa: totalExpenses,
    memberBalances: month?.settlements ?? [],
    recentTransactions: [
      ...bazar.map((item) => ({ type: 'BAZAR', date: item.purchaseDate, amountPaisa: item.amountPaisa, id: item.id })),
      ...deposits.map((item) => ({ type: 'DEPOSIT', date: item.depositDate, amountPaisa: item.amountPaisa, id: item.id })),
      ...expenses.map((item) => ({ type: 'EXPENSE', date: item.expenseDate, amountPaisa: item.amountPaisa, id: item.id })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 20),
  };
};

export const memberDashboard = async (memberId: string) => {
  if (!await prisma.member.findUnique({ where: { id: memberId } })) throw new AppError(404, 'Member not found');
  const bounds = monthBounds(currentMonthKey());
  const [meals, deposits, bazar, expenseShares, expensePayments, month] = await Promise.all([
    prisma.mealRecord.findMany({ where: { memberId, date: { gte: bounds.start, lt: bounds.end } } }),
    prisma.deposit.findMany({ where: { memberId, depositDate: { gte: bounds.start, lt: bounds.end } } }),
    prisma.bazarEntry.findMany({ where: { paidByMemberId: memberId, purchaseDate: { gte: bounds.start, lt: bounds.end } } }),
    prisma.expenseShare.findMany({ where: { memberId, expense: { expenseDate: { gte: bounds.start, lt: bounds.end } } } }),
    prisma.expense.findMany({ where: { paidByMemberId: memberId, expenseDate: { gte: bounds.start, lt: bounds.end } } }),
    prisma.messMonth.findUnique({ where: { monthKey: currentMonthKey() }, include: { settlements: { where: { memberId } } } }),
  ]);
  const totalMeals = meals.reduce((sum, item) => sum + item.quantityUnits, 0);
  const depositPaisa = deposits.reduce((sum, item) => sum + item.amountPaisa, 0);
  const bazarCreditPaisa = bazar.reduce((sum, item) => sum + item.amountPaisa, 0);
  const allocatedExpensePaisa = expenseShares.reduce((sum, item) => sum + item.amountPaisa, 0);
  const expensePaymentCreditPaisa = expensePayments.reduce((sum, item) => sum + item.amountPaisa, 0);
  const settlement = month?.settlements[0];
  return {
    memberMealCount: totalMeals,
    mealCostPaisa: settlement?.mealCostPaisa ?? 0,
    depositsPaisa: depositPaisa,
    allocatedExpensesPaisa: allocatedExpensePaisa,
    personalBazarCreditsPaisa: bazarCreditPaisa,
    expensePaymentCreditsPaisa: expensePaymentCreditPaisa,
    currentBalancePaisa: settlement?.balancePaisa ?? 0,
    recentTransactions: [
      ...deposits.map((item) => ({ type: 'DEPOSIT', date: item.depositDate, amountPaisa: item.amountPaisa, id: item.id })),
      ...bazar.map((item) => ({ type: 'BAZAR_PAYMENT', date: item.purchaseDate, amountPaisa: item.amountPaisa, id: item.id })),
      ...expensePayments.map((item) => ({ type: 'EXPENSE_PAYMENT', date: item.expenseDate, amountPaisa: item.amountPaisa, id: item.id })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 20),
  };
};
