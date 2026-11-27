import { z } from 'zod';
import { objectIdSchema } from '../member/member.validation.js';

export const mealCreateSchema = z.object({
  memberId: objectIdSchema,
  date: z.coerce.date(),
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER']),
  quantityUnits: z.number().int().min(0).max(2),
  note: z.string().trim().optional(),
});
export const mealBulkSchema = z.object({ meals: z.array(mealCreateSchema).min(1).max(500) });
export const mealPatchSchema = mealCreateSchema.partial();
export const mealParamsSchema = z.object({ id: objectIdSchema });
export const mealQuerySchema = z.object({
  memberId: objectIdSchema.optional(),
  date: z.coerce.date().optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});
