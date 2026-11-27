import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import { monthBounds } from '../../shared/date.js';
import { allocateInteger } from '../../shared/money.js';

export const closeMonth = async (monthKey: string) => {
  const bounds = monthBounds(monthKey);
  return prisma.$transaction(async (tx) => {
    let month = await tx.messMonth.findUnique({ where: { monthKey } });
    if (month?.status === 'CLOSED') throw new AppError(409, 'Month is already closed');

    const members = await tx.member.findMany({
      where: {
        joiningDate: { lt: bounds.end },
        OR: [{ leavingDate: null }, { leavingDate: { gte: bounds.start } }],
      },
    });
    const [bazar, meals, deposits, expenses] = await Promise.all([
      tx.bazarEntry.findMany({ where: { purchaseDate: { gte: bounds.start, lt: bounds.end } } }),
      tx.mealRecord.findMany({ where: { date: { gte: bounds.start, lt: bounds.end } } }),
      tx.deposit.findMany({ where: { depositDate: { gte: bounds.start, lt: bounds.end } } }),
      tx.expense.findMany({ where: { expenseDate: { gte: bounds.start, lt: bounds.end } }, include: { shares: true } }),
    ]);

    const totalBazarPaisa = bazar.reduce((sum, entry) => sum + entry.amountPaisa, 0);
    const totalExpensePaisa = expenses.reduce((sum, expense) => sum + expense.amountPaisa, 0);
    const mealUnitsByMember = new Map<string, number>();
    for (const meal of meals) mealUnitsByMember.set(meal.memberId, (mealUnitsByMember.get(meal.memberId) ?? 0) + meal.quantityUnits);
    const totalMealsUnits = [...mealUnitsByMember.values()].reduce((sum, units) => sum + units, 0);
    const mealCosts = allocateInteger(totalBazarPaisa, members.map((member) => mealUnitsByMember.get(member.id) ?? 0));

    month = await tx.messMonth.upsert({
      where: { monthKey },
      create: {
        monthKey,
        status: 'OPEN',
        totalBazarPaisa,
        totalMealsUnits,
        mealRateNumeratorPaisa: totalBazarPaisa,
        mealRateDenominatorUnits: totalMealsUnits,
        totalExpensePaisa,
      },
      update: {
        totalBazarPaisa,
        totalMealsUnits,
        mealRateNumeratorPaisa: totalBazarPaisa,
        mealRateDenominatorUnits: totalMealsUnits,
        totalExpensePaisa,
      },
    });
    await tx.memberSettlement.deleteMany({ where: { messMonthId: month.id } });

    const settlements = [];
    for (let i = 0; i < members.length; i++) {
      const member = members[i];
      const mealUnits = mealUnitsByMember.get(member.id) ?? 0;
      const mealCostPaisa = mealCosts[i] ?? 0;
      const otherExpensePaisa = expenses.reduce((sum, expense) =>
        sum + (expense.shares.find((share) => share.memberId === member.id)?.amountPaisa ?? 0), 0);
      const depositPaisa = deposits.filter((deposit) => deposit.memberId === member.id).reduce((sum, deposit) => sum + deposit.amountPaisa, 0);
      const bazarCreditPaisa = bazar.filter((entry) => entry.paymentSource === 'MEMBER' && entry.paidByMemberId === member.id)
        .reduce((sum, entry) => sum + entry.amountPaisa, 0);
      const expensePaymentCreditPaisa = expenses.filter((expense) => expense.paymentSource === 'MEMBER' && expense.paidByMemberId === member.id)
        .reduce((sum, expense) => sum + expense.amountPaisa, 0);
      const totalCostPaisa = mealCostPaisa + otherExpensePaisa;
      const totalCreditPaisa = depositPaisa + bazarCreditPaisa + expensePaymentCreditPaisa;
      settlements.push(await tx.memberSettlement.create({
        data: {
          messMonthId: month.id,
          memberId: member.id,
          mealUnits,
          mealCostPaisa,
          otherExpensePaisa,
          totalCostPaisa,
          depositPaisa,
          bazarCreditPaisa,
          expensePaymentCreditPaisa,
          totalCreditPaisa,
          balancePaisa: totalCostPaisa - totalCreditPaisa,
        },
      }));
    }

    month = await tx.messMonth.update({
      where: { id: month.id },
      data: { status: 'CLOSED', closedAt: new Date() },
    });
    await tx.auditLog.create({
      data: { action: 'CLOSE_MONTH', entity: 'MessMonth', entityId: month.id, newData: month as object },
    });
    return { month, settlements };
  });
};

export const listSettlements = async () =>
  prisma.messMonth.findMany({ include: { settlements: true }, orderBy: { monthKey: 'desc' } });

export const getSettlementByMonth = async (monthKey: string) => {
  const month = await prisma.messMonth.findUnique({ where: { monthKey }, include: { settlements: true } });
  if (!month) throw new AppError(404, 'Settlement not found');
  return month;
};

export const getMemberSettlement = async (monthKey: string, memberId: string) => {
  const month = await prisma.messMonth.findUnique({ where: { monthKey } });
  if (!month) throw new AppError(404, 'Settlement not found');
  const settlement = await prisma.memberSettlement.findUnique({
    where: { messMonthId_memberId: { messMonthId: month.id, memberId } },
  });
  if (!settlement) throw new AppError(404, 'Member settlement not found');
  return settlement;
};
