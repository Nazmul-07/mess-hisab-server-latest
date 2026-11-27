import { z } from 'zod';

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ObjectId');
export const memberCreateSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  email: z.string().email().optional(),
  photo: z.string().url().optional(),
  role: z.enum(['MANAGER', 'MEMBER']).optional().default('MEMBER'),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional().default('ACTIVE'),
  joiningDate: z.coerce.date(),
  leavingDate: z.coerce.date().optional(),
  notes: z.string().trim().optional(),
});
export const memberPatchSchema = memberCreateSchema.partial();
export const memberStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']),
  leavingDate: z.coerce.date().optional(),
});
export const memberParamsSchema = z.object({ id: objectIdSchema });
export const memberQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});
