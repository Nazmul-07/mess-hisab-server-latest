import { prisma } from '../../config/prisma.js';
import { AppError } from '../../shared/AppError.js';

export const getSettings = async () => {
  const settings = await prisma.appSettings.findFirst();
  if (settings) return settings;
  const mess = await prisma.mess.findFirst();
  return prisma.appSettings.create({
    data: {
      messDetails: mess ? { name: mess.name, address: mess.address, contact: mess.contact } : {},
      defaultCurrency: mess?.currency ?? 'BDT',
      timezone: mess?.timezone ?? 'Asia/Dhaka',
      mealTrackingConfig: { unitsPerFullMeal: 2 },
    },
  });
};
export const updateSettings = async (input: any) => {
  if (input.managerMemberId) {
    const member = await prisma.member.findUnique({ where: { id: input.managerMemberId } });
    if (!member) throw new AppError(400, 'Manager member not found');
    await prisma.member.updateMany({ data: { role: 'MEMBER' } });
    await prisma.member.update({ where: { id: input.managerMemberId }, data: { role: 'MANAGER' } });
  }
  const settings = await getSettings();
  const updated = await prisma.appSettings.update({ where: { id: settings.id }, data: input });
  await prisma.auditLog.create({ data: { action: 'UPDATE', entity: 'AppSettings', entityId: settings.id, previousData: settings as object, newData: updated as object } });
  return updated;
};
