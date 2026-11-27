import { z } from 'zod';
import { objectIdSchema } from '../member/member.validation.js';

const bazarBaseSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  amountPaisa: z.number().int().positive(),
  purchaseDate: z.coerce.date(),
  category: z.string().trim().min(1),
  paymentSource: z.enum(['MEMBER', 'CASHBOX']),
  paidByMemberId: objectIdSchema.optional(),
  paymentMethod: z.string().trim().min(1),
  receiptUrl: z.string().url().optional(),
});
export const bazarCreateSchema = bazarBaseSchema.superRefine((value, ctx) => {
  if (value.paymentSource === 'MEMBER' && !value.paidByMemberId) ctx.addIssue({ code: 'custom', message: 'paidByMemberId is required for MEMBER payments' });
  if (value.paymentSource === 'CASHBOX' && value.paidByMemberId) ctx.addIssue({ code: 'custom', message: 'paidByMemberId must be null for CASHBOX payments' });
});
export const bazarPatchSchema = bazarBaseSchema.partial();
export const bazarParamsSchema = z.object({ id: objectIdSchema });
export const bazarQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});
