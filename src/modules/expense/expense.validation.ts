import { z } from 'zod';
import { objectIdSchema } from '../member/member.validation.js';

const expenseBaseSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  category: z.enum(['RENT', 'ELECTRICITY', 'GAS', 'WIFI', 'WATER', 'CLEANING', 'MAINTENANCE', 'OTHER']),
  amountPaisa: z.number().int().positive(),
  expenseDate: z.coerce.date(),
  allocationMethod: z.enum(['EQUAL', 'MEAL_BASED', 'CUSTOM']),
  paymentSource: z.enum(['MEMBER', 'CASHBOX']),
  paidByMemberId: objectIdSchema.optional(),
  paymentMethod: z.string().trim().min(1),
  customShares: z.array(z.object({ memberId: objectIdSchema, amountPaisa: z.number().int().nonnegative() })).optional(),
});
export const expenseCreateSchema = expenseBaseSchema.superRefine((value, ctx) => {
  if (value.paymentSource === 'MEMBER' && !value.paidByMemberId) ctx.addIssue({ code: 'custom', message: 'paidByMemberId is required for MEMBER payments' });
  if (value.paymentSource === 'CASHBOX' && value.paidByMemberId) ctx.addIssue({ code: 'custom', message: 'paidByMemberId must be null for CASHBOX payments' });
  if (value.allocationMethod === 'CUSTOM') {
    if (!value.customShares || value.customShares.length === 0) ctx.addIssue({ code: 'custom', message: 'customShares are required' });
    else if (value.customShares.reduce((sum, share) => sum + share.amountPaisa, 0) !== value.amountPaisa) ctx.addIssue({ code: 'custom', message: 'Custom shares must equal the expense amount' });
  }
});
export const expensePatchSchema = expenseBaseSchema.partial();
export const expenseParamsSchema = z.object({ id: objectIdSchema });
export const expenseQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});
