import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { createExpenseController, deleteExpenseController, getExpenseController, listExpenseController, updateExpenseController } from './expense.controller.js';
import { expenseCreateSchema, expenseParamsSchema, expensePatchSchema, expenseQuerySchema } from './expense.validation.js';

export const expenseRouter = Router();
expenseRouter.post('/', validate({ body: expenseCreateSchema }), createExpenseController);
expenseRouter.get('/', validate({ query: expenseQuerySchema }), listExpenseController);
expenseRouter.get('/:id', validate({ params: expenseParamsSchema }), getExpenseController);
expenseRouter.patch('/:id', validate({ params: expenseParamsSchema, body: expensePatchSchema }), updateExpenseController);
expenseRouter.delete('/:id', validate({ params: expenseParamsSchema }), deleteExpenseController);
