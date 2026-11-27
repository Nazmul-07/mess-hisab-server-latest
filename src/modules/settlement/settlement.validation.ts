import { z } from 'zod';
import { objectIdSchema } from '../member/member.validation.js';

export const closeSchema = z.object({ monthKey: z.string().regex(/^\d{4}-\d{2}$/) });
export const monthParamSchema = z.object({ monthKey: z.string().regex(/^\d{4}-\d{2}$/) });
export const memberMonthParamSchema = z.object({
  monthKey: z.string().regex(/^\d{4}-\d{2}$/),
  memberId: objectIdSchema,
});
