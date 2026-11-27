import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import type { MessInput } from './mess.interface.js';

export const getMess = async () => {
  const mess = await prisma.mess.findFirst();
  if (!mess) throw new AppError(404, 'Mess has not been set up');
  return mess;
};

export const setupMess = async (input: MessInput) => {
  const existing = await prisma.mess.findFirst();
  if (existing) throw new AppError(409, 'Mess is already set up');
  return prisma.mess.create({ data: input });
};

export const updateMess = async (input: Partial<MessInput>) =>
  prisma.mess.update({ where: { id: (await getMess()).id }, data: input });
