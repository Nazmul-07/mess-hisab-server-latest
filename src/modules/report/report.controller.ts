import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { balancesReport, bazarReport, expenseReport, memberReport, monthlyReport } from './report.service.js';

export const monthlyReportController = catchAsync(async (req: Request, res: Response) =>
  sendResponse(res, 200, 'Monthly report retrieved', await monthlyReport(String(req.query.monthKey))));
export const memberReportController = catchAsync(async (req: Request, res: Response) =>
  sendResponse(res, 200, 'Member report retrieved', await memberReport(String(req.params.memberId), req.query.monthKey as string | undefined)));
export const bazarReportController = catchAsync(async (req: Request, res: Response) =>
  sendResponse(res, 200, 'Bazar report retrieved', await bazarReport(req.query.monthKey as string | undefined)));
export const expenseReportController = catchAsync(async (req: Request, res: Response) =>
  sendResponse(res, 200, 'Expense report retrieved', await expenseReport(req.query.monthKey as string | undefined)));
export const balancesReportController = catchAsync(async (req: Request, res: Response) =>
  sendResponse(res, 200, 'Balances report retrieved', await balancesReport(req.query.monthKey as string | undefined)));
