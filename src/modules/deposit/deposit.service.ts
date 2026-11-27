import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import { monthBounds } from '../../shared/date.js';
import { paginate } from '../../shared/pagination.js';

const assertOpen = async (date: Date) => {
  const month = await prisma.messMonth.findUnique({ where: { monthKey: date.toISOString().slice(0, 7) } });
  if (month?.status === 'CLOSED') throw new AppError(409, 'Closed-month transactions cannot be edited');
};

export const createDeposit = async (input: any) => {
  await assertOpen(input.depositDate);
  if (!await prisma.member.findUnique({ where: { id: input.memberId } })) throw new AppError(400, 'Member not found');
  const item = await prisma.deposit.create({ data: input });
  await prisma.auditLog.create({ data: { action: 'CREATE', entity: 'Deposit', entityId: item.id, newData: item as object } });
  return item;
};
export const listDeposits = async (query: any) => {
  const bounds = query.month ? monthBounds(query.month) : null;
  const where: any = {
    ...(query.memberId ? { memberId: query.memberId } : {}),
    ...(bounds ? { depositDate: { gte: bounds.start, lt: bounds.end } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.deposit.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: { depositDate: 'desc' } }),
    prisma.deposit.count({ where }),
  ]);
  return paginate(items, query.page, query.limit, total);
};
export const getDeposit = async (id: string) => {
  const item = await prisma.deposit.findUnique({ where: { id } });
  if (!item) throw new AppError(404, 'Deposit not found');
  return item;
};
export const updateDeposit = async (id: string, input: any) => {
  const previous = await getDeposit(id);
  await assertOpen(input.depositDate ? new Date(input.depositDate) : previous.depositDate);
  if (input.memberId && !await prisma.member.findUnique({ where: { id: input.memberId } })) throw new AppError(400, 'Member not found');
  const item = await prisma.deposit.update({ where: { id }, data: input });
  await prisma.auditLog.create({ data: { action: 'UPDATE', entity: 'Deposit', entityId: id, previousData: previous as object, newData: item as object } });
  return item;
};
export const deleteDeposit = async (id: string) => {
  const previous = await getDeposit(id);
  await assertOpen(previous.depositDate);
  await prisma.deposit.delete({ where: { id } });
  await prisma.auditLog.create({ data: { action: 'DELETE', entity: 'Deposit', entityId: id, previousData: previous as object } });
  return previous;
};
