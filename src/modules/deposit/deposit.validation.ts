import { z } from 'zod';
import { objectIdSchema } from '../member/member.validation.js';

export const depositCreateSchema = z.object({
  memberId: objectIdSchema,
  amountPaisa: z.number().int().positive(),
  depositDate: z.coerce.date(),
  paymentMethod: z.string().trim().min(1),
  note: z.string().trim().optional(),
});
export const depositPatchSchema = depositCreateSchema.partial();
export const depositParamsSchema = z.object({ id: objectIdSchema });
export const depositQuerySchema = z.object({
  memberId: objectIdSchema.optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});
