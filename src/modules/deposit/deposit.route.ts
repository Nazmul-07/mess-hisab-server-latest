import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { createDepositController, deleteDepositController, getDepositController, listDepositController, updateDepositController } from './deposit.controller.js';
import { depositCreateSchema, depositParamsSchema, depositPatchSchema, depositQuerySchema } from './deposit.validation.js';

export const depositRouter = Router();
depositRouter.post('/', validate({ body: depositCreateSchema }), createDepositController);
depositRouter.get('/', validate({ query: depositQuerySchema }), listDepositController);
depositRouter.get('/:id', validate({ params: depositParamsSchema }), getDepositController);
depositRouter.patch('/:id', validate({ params: depositParamsSchema, body: depositPatchSchema }), updateDepositController);
depositRouter.delete('/:id', validate({ params: depositParamsSchema }), deleteDepositController);
