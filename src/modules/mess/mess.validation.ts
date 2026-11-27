import { z } from 'zod';

export const messSetupSchema = z.object({
  name: z.string().trim().min(1),
  address: z.string().trim().min(1),
  currency: z.string().trim().optional().default('BDT'),
  timezone: z.string().trim().optional().default('Asia/Dhaka'),
  contact: z.string().trim().optional(),
});

export const messPatchSchema = messSetupSchema.partial();
