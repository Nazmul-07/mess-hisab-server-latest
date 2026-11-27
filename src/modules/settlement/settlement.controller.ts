import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { closeMonth, getMemberSettlement, getSettlementByMonth, listSettlements } from './settlement.service.js';

export const closeMonthController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Month closed successfully', await closeMonth(req.body.monthKey)));
export const listSettlementController = catchAsync(async (_req: Request, res: Response) => sendResponse(res, 200, 'Settlements retrieved', await listSettlements()));
export const getSettlementController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Settlement retrieved', await getSettlementByMonth(String(req.params.monthKey))));
export const getMemberSettlementController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Member settlement retrieved', await getMemberSettlement(String(req.params.monthKey), String(req.params.memberId))));
