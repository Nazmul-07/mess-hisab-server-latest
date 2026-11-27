import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import { currentMonthKey, monthBounds } from '../../shared/date.js';
import { paginate } from '../../shared/pagination.js';

const assertOpenDate = async (date: Date) => {
  const monthKey = date.toISOString().slice(0, 7);
  const month = await prisma.messMonth.findUnique({ where: { monthKey } });
  if (month?.status === 'CLOSED') throw new AppError(409, 'Closed-month transactions cannot be edited');
};

export const createBazar = async (input: any) => {
  if (input.paymentSource === 'MEMBER') {
    await prisma.member.findUnique({ where: { id: input.paidByMemberId } }).then((m) => {
      if (!m) throw new AppError(400, 'Paid-by member not found');
    });
  }
  await assertOpenDate(input.purchaseDate);
  const data = { ...input, paidByMemberId: input.paymentSource === 'MEMBER' ? input.paidByMemberId : null };
  const item = await prisma.bazarEntry.create({ data });
  await prisma.auditLog.create({ data: { action: 'CREATE', entity: 'BazarEntry', entityId: item.id, newData: item as object } });
  return item;
};

export const listBazar = async (query: any) => {
  const bounds = query.month ? monthBounds(query.month) : null;
  const where: any = {
    ...(bounds ? { purchaseDate: { gte: bounds.start, lt: bounds.end } } : {}),
    ...((query.startDate || query.endDate) ? { purchaseDate: {
      ...(query.startDate ? { gte: query.startDate } : {}),
      ...(query.endDate ? { lte: query.endDate } : {}),
    } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.bazarEntry.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: { purchaseDate: 'desc' } }),
    prisma.bazarEntry.count({ where }),
  ]);
  return paginate(items, query.page, query.limit, total);
};

export const getBazar = async (id: string) => {
  const item = await prisma.bazarEntry.findUnique({ where: { id } });
  if (!item) throw new AppError(404, 'Bazar entry not found');
  return item;
};

export const updateBazar = async (id: string, input: any) => {
  const previous = await getBazar(id);
  await assertOpenDate(input.purchaseDate ? new Date(input.purchaseDate) : previous.purchaseDate);
  if (input.paidByMemberId) {
    if (!await prisma.member.findUnique({ where: { id: input.paidByMemberId } })) throw new AppError(400, 'Paid-by member not found');
  }
  const data = { ...input, ...(input.paymentSource === 'CASHBOX' ? { paidByMemberId: null } : {}) };
  const item = await prisma.bazarEntry.update({ where: { id }, data });
  await prisma.auditLog.create({ data: { action: 'UPDATE', entity: 'BazarEntry', entityId: id, previousData: previous as object, newData: item as object } });
  return item;
};

export const deleteBazar = async (id: string) => {
  const previous = await getBazar(id);
  await assertOpenDate(previous.purchaseDate);
  await prisma.bazarEntry.delete({ where: { id } });
  await prisma.auditLog.create({ data: { action: 'DELETE', entity: 'BazarEntry', entityId: id, previousData: previous as object } });
  return previous;
};
