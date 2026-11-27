import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';
import { paginate } from '../../shared/pagination.js';
import type { MemberInput } from './member.interface.js';

export const createMember = async (input: MemberInput) => {
  if (await prisma.member.findUnique({ where: { phone: input.phone } })) {
    throw new AppError(409, 'A member with this phone already exists');
  }
  const count = await prisma.member.count();
  if (count === 0 && input.role !== 'MANAGER') input.role = 'MANAGER';
  if (input.role === 'MANAGER') {
    await prisma.member.updateMany({ data: { role: 'MEMBER' } });
  }
  const member = await prisma.member.create({ data: input });
  await prisma.auditLog.create({
    data: { action: 'CREATE', entity: 'Member', entityId: member.id, newData: member as object },
  });
  return member;
};

export const listMembers = async (query: { status?: string; search?: string; page: number; limit: number }) => {
  const where = {
    ...(query.status ? { status: query.status as 'ACTIVE' | 'INACTIVE' } : {}),
    ...(query.search
      ? { OR: [{ name: { contains: query.search, mode: 'insensitive' as const } }, { phone: { contains: query.search } }] }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.member.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: { createdAt: 'desc' } }),
    prisma.member.count({ where }),
  ]);
  return paginate(items, query.page, query.limit, total);
};

export const getMember = async (id: string) => {
  const member = await prisma.member.findUnique({ where: { id } });
  if (!member) throw new AppError(404, 'Member not found');
  return member;
};

export const updateMember = async (id: string, input: Partial<MemberInput>) => {
  const previous = await getMember(id);
  if (input.phone && input.phone !== previous.phone) {
    if (await prisma.member.findUnique({ where: { phone: input.phone } })) {
      throw new AppError(409, 'A member with this phone already exists');
    }
  }
  if (input.role === 'MANAGER') await prisma.member.updateMany({ data: { role: 'MEMBER' } });
  const member = await prisma.member.update({ where: { id }, data: input });
  await prisma.auditLog.create({
    data: { action: 'UPDATE', entity: 'Member', entityId: id, previousData: previous as object, newData: member as object },
  });
  return member;
};

export const setMemberStatus = async (id: string, status: 'ACTIVE' | 'INACTIVE', leavingDate?: Date) =>
  updateMember(id, { status, ...(status === 'INACTIVE' ? { leavingDate: leavingDate ?? new Date() } : {}) });

export const softDeleteMember = async (id: string) => {
  const previous = await getMember(id);
  const member = await prisma.member.update({
    where: { id },
    data: { status: 'INACTIVE', leavingDate: previous.leavingDate ?? new Date() },
  });
  await prisma.auditLog.create({
    data: { action: 'SOFT_DELETE', entity: 'Member', entityId: id, previousData: previous as object, newData: member as object },
  });
  return member;
};
