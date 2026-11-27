import { z } from 'zod';
import { objectIdSchema } from '../member/member.validation.js';

export const settingsPatchSchema = z.object({
  messDetails: z.record(z.string(), z.unknown()).optional(),
  managerMemberId: objectIdSchema.nullable().optional(),
  defaultCurrency: z.string().optional(),
  timezone: z.string().optional(),
  mealTrackingConfig: z.record(z.string(), z.unknown()).optional(),
});
