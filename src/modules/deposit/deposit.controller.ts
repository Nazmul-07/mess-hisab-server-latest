import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { createDeposit, deleteDeposit, getDeposit, listDeposits, updateDeposit } from './deposit.service.js';

export const createDepositController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 201, 'Deposit created', await createDeposit(req.body)));
export const listDepositController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Deposits retrieved', await listDeposits(req.query)));
export const getDepositController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Deposit retrieved', await getDeposit(String(req.params.id))));
export const updateDepositController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Deposit updated', await updateDeposit(String(req.params.id), req.body)));
export const deleteDepositController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Deposit deleted', await deleteDeposit(String(req.params.id))));
