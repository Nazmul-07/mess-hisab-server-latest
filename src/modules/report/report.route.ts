import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.middleware.js';
import { objectIdSchema } from '../member/member.validation.js';
import { balancesReportController, bazarReportController, expenseReportController, memberReportController, monthlyReportController } from './report.controller.js';

const monthQuery = z.object({ monthKey: z.string().regex(/^\d{4}-\d{2}$/).optional() });
const monthlyQuery = z.object({ monthKey: z.string().regex(/^\d{4}-\d{2}$/) });
export const reportRouter = Router();
reportRouter.get('/monthly', validate({ query: monthlyQuery }), monthlyReportController);
reportRouter.get('/member/:memberId', validate({ params: z.object({ memberId: objectIdSchema }), query: monthQuery }), memberReportController);
reportRouter.get('/bazar', validate({ query: monthQuery }), bazarReportController);
reportRouter.get('/expenses', validate({ query: monthQuery }), expenseReportController);
reportRouter.get('/balances', validate({ query: monthQuery }), balancesReportController);
