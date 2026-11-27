import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import { monthBounds } from '../../shared/date.js';
import { paginate } from '../../shared/pagination.js';

const assertOpenDate = async (date: Date) => {
  const monthKey = date.toISOString().slice(0, 7);
  const month = await prisma.messMonth.findUnique({ where: { monthKey } });
  if (month?.status === 'CLOSED') throw new AppError(409, 'Closed-month transactions cannot be edited');
};

export const createMeal = async (input: any) => {
  await assertOpenDate(input.date);
  const member = await prisma.member.findUnique({ where: { id: input.memberId } });
  if (!member) throw new AppError(400, 'Member not found');
  if (input.date < member.joiningDate || (member.leavingDate && input.date > member.leavingDate)) {
    throw new AppError(400, 'Member was not eligible on this date');
  }
  try {
    const item = await prisma.mealRecord.create({ data: input });
    await prisma.auditLog.create({ data: { action: 'CREATE', entity: 'MealRecord', entityId: item.id, newData: item as object } });
    return item;
  } catch (error: any) {
    if (error?.code === 'P2002') throw new AppError(409, 'Duplicate meal record for member, date and meal type');
    throw error;
  }
};

export const createBulkMeals = async (meals: any[]) => {
  const created: any[] = [];
  for (const meal of meals) created.push(await createMeal(meal));
  return created;
};

export const listMeals = async (query: any) => {
  const bounds = query.month ? monthBounds(query.month) : null;
  const where: any = {
    ...(query.memberId ? { memberId: query.memberId } : {}),
    ...(query.date ? { date: query.date } : {}),
    ...(bounds ? { date: { gte: bounds.start, lt: bounds.end } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.mealRecord.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: [{ date: 'desc' }, { mealType: 'asc' }] }),
    prisma.mealRecord.count({ where }),
  ]);
  return paginate(items, query.page, query.limit, total);
};

export const getMeal = async (id: string) => {
  const item = await prisma.mealRecord.findUnique({ where: { id } });
  if (!item) throw new AppError(404, 'Meal record not found');
  return item;
};

export const updateMeal = async (id: string, input: any) => {
  const previous = await getMeal(id);
  await assertOpenDate(input.date ? new Date(input.date) : previous.date);
  try {
    const item = await prisma.mealRecord.update({ where: { id }, data: input });
    await prisma.auditLog.create({ data: { action: 'UPDATE', entity: 'MealRecord', entityId: id, previousData: previous as object, newData: item as object } });
    return item;
  } catch (error: any) {
    if (error?.code === 'P2002') throw new AppError(409, 'Duplicate meal record for member, date and meal type');
    throw error;
  }
};

export const deleteMeal = async (id: string) => {
  const previous = await getMeal(id);
  await assertOpenDate(previous.date);
  await prisma.mealRecord.delete({ where: { id } });
  await prisma.auditLog.create({ data: { action: 'DELETE', entity: 'MealRecord', entityId: id, previousData: previous as object } });
  return previous;
};
