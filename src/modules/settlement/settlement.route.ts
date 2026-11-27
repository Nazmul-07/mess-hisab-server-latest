import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { closeMonthController, getMemberSettlementController, getSettlementController, listSettlementController } from './settlement.controller.js';
import { closeSchema, memberMonthParamSchema, monthParamSchema } from './settlement.validation.js';

export const settlementRouter = Router();
settlementRouter.get('/', listSettlementController);
settlementRouter.post('/close', validate({ body: closeSchema }), closeMonthController);
settlementRouter.get('/:monthKey', validate({ params: monthParamSchema }), getSettlementController);
settlementRouter.get('/:monthKey/members/:memberId', validate({ params: memberMonthParamSchema }), getMemberSettlementController);
