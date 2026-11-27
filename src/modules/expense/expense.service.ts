import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import { monthBounds } from '../../shared/date.js';
import { allocateInteger } from '../../shared/money.js';
import { paginate } from '../../shared/pagination.js';

const eligibleMembers = async (date: Date) =>
  prisma.member.findMany({
    where: {
      joiningDate: { lte: date },
      OR: [{ leavingDate: null }, { leavingDate: { gte: date } }],
    },
  });

const assertOpen = async (date: Date) => {
  const month = await prisma.messMonth.findUnique({ where: { monthKey: date.toISOString().slice(0, 7) } });
  if (month?.status === 'CLOSED') throw new AppError(409, 'Closed-month transactions cannot be edited');
};

export const createExpense = async (input: any) => {
  await assertOpen(input.expenseDate);
  const members = await eligibleMembers(input.expenseDate);
  if (members.length === 0) throw new AppError(400, 'No eligible members');
  if (input.paymentSource === 'MEMBER' && !await prisma.member.findUnique({ where: { id: input.paidByMemberId } })) {
    throw new AppError(400, 'Paid-by member not found');
  }

  let allocations: { memberId: string; amountPaisa: number }[];
  if (input.allocationMethod === 'CUSTOM') {
    allocations = input.customShares;
  } else if (input.allocationMethod === 'EQUAL') {
    allocations = allocateInteger(input.amountPaisa, members.map(() => 1)).map((amountPaisa, i) => ({ memberId: members[i].id, amountPaisa }));
  } else {
    const monthBoundsValue = monthBounds(input.expenseDate.toISOString().slice(0, 7));
    const weights = await Promise.all(members.map(async (member) => {
      const meals = await prisma.mealRecord.findMany({ where: { memberId: member.id, date: { gte: monthBoundsValue.start, lt: monthBoundsValue.end } } });
      return meals.reduce((sum, meal) => sum + meal.quantityUnits, 0);
    }));
    allocations = allocateInteger(input.amountPaisa, weights).map((amountPaisa, i) => ({ memberId: members[i].id, amountPaisa }));
  }

  if (allocations.reduce((sum, share) => sum + share.amountPaisa, 0) !== input.amountPaisa) throw new AppError(400, 'Allocation total does not equal expense amount');
  if (input.allocationMethod === 'CUSTOM') {
    const eligibleIds = new Set(members.map((member) => member.id));
    if (allocations.some((share) => !eligibleIds.has(share.memberId))) throw new AppError(400, 'Custom share contains an ineligible member');
  }

  const { customShares, ...expenseInput } = input;
  const expense = await prisma.expense.create({
    data: {
      ...expenseInput,
      paidByMemberId: input.paymentSource === 'MEMBER' ? input.paidByMemberId : null,
      shares: { create: allocations },
    },
  });
  await prisma.auditLog.create({ data: { action: 'CREATE', entity: 'Expense', entityId: expense.id, newData: expense as object } });
  return { ...expense, shares: allocations };
};

export const listExpenses = async (query: any) => {
  const bounds = query.month ? monthBounds(query.month) : null;
  const where: any = bounds ? { expenseDate: { gte: bounds.start, lt: bounds.end } } : {};
  const [items, total] = await Promise.all([
    prisma.expense.findMany({ where, include: { shares: true }, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: { expenseDate: 'desc' } }),
    prisma.expense.count({ where }),
  ]);
  return paginate(items, query.page, query.limit, total);
};
export const getExpense = async (id: string) => {
  const item = await prisma.expense.findUnique({ where: { id }, include: { shares: true } });
  if (!item) throw new AppError(404, 'Expense not found');
  return item;
};

export const updateExpense = async (id: string, input: any) => {
  const previous = await getExpense(id);
  const expenseDate = input.expenseDate ? new Date(input.expenseDate) : previous.expenseDate;
  await assertOpen(expenseDate);
  const amountPaisa = input.amountPaisa ?? previous.amountPaisa;
  const allocationMethod = input.allocationMethod ?? previous.allocationMethod;
  const members = await eligibleMembers(expenseDate);

  let allocations: { memberId: string; amountPaisa: number }[];
  if (allocationMethod === 'CUSTOM') {
    allocations = input.customShares ?? previous.shares.map((share) => ({ memberId: share.memberId, amountPaisa: share.amountPaisa }));
  } else if (allocationMethod === 'EQUAL') {
    allocations = allocateInteger(amountPaisa, members.map(() => 1)).map((amountPaisaValue, i) => ({
      memberId: members[i].id,
      amountPaisa: amountPaisaValue,
    }));
  } else {
    const bounds = monthBounds(expenseDate.toISOString().slice(0, 7));
    const weights = await Promise.all(members.map(async (member) => {
      const meals = await prisma.mealRecord.findMany({
        where: { memberId: member.id, date: { gte: bounds.start, lt: bounds.end } },
      });
      return meals.reduce((sum, meal) => sum + meal.quantityUnits, 0);
    }));
    allocations = allocateInteger(amountPaisa, weights).map((amountPaisaValue, i) => ({
      memberId: members[i].id,
      amountPaisa: amountPaisaValue,
    }));
  }
  if (allocations.reduce((sum, share) => sum + share.amountPaisa, 0) !== amountPaisa) {
    throw new AppError(400, 'Allocation total does not equal expense amount');
  }
  if (input.paymentSource === 'MEMBER' || (!input.paymentSource && previous.paymentSource === 'MEMBER')) {
    const payerId = input.paidByMemberId ?? previous.paidByMemberId;
    if (!payerId || !await prisma.member.findUnique({ where: { id: payerId } })) {
      throw new AppError(400, 'Paid-by member not found');
    }
  }

  const { customShares, ...expenseInput } = input;
  const expense = await prisma.expense.update({
    where: { id },
    data: {
      ...expenseInput,
      paidByMemberId:
        (input.paymentSource ?? previous.paymentSource) === 'MEMBER'
          ? (input.paidByMemberId ?? previous.paidByMemberId)
          : null,
    },
  });
  await prisma.expenseShare.deleteMany({ where: { expenseId: id } });
  await prisma.expenseShare.createMany({ data: allocations.map((share) => ({ ...share, expenseId: id })) });
  await prisma.auditLog.create({
    data: { action: 'UPDATE', entity: 'Expense', entityId: id, previousData: previous as object, newData: expense as object },
  });
  return { ...expense, shares: allocations };
};

export const deleteExpense = async (id: string) => {
  const previous = await getExpense(id);
  await assertOpen(previous.expenseDate);
  await prisma.expenseShare.deleteMany({ where: { expenseId: id } });
  await prisma.expense.delete({ where: { id } });
  await prisma.auditLog.create({ data: { action: 'DELETE', entity: 'Expense', entityId: id, previousData: previous as object } });
  return previous;
};
