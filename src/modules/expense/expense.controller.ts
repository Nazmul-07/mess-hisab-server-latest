import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { createExpense, deleteExpense, getExpense, listExpenses, updateExpense } from './expense.service.js';

export const createExpenseController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 201, 'Expense created', await createExpense(req.body)));
export const listExpenseController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Expenses retrieved', await listExpenses(req.query)));
export const getExpenseController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Expense retrieved', await getExpense(String(req.params.id))));
export const updateExpenseController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Expense updated', await updateExpense(String(req.params.id), req.body)));
export const deleteExpenseController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Expense deleted', await deleteExpense(String(req.params.id))));
