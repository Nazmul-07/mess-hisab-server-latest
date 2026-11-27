import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { managerDashboard, memberDashboard } from './dashboard.service.js';

export const managerDashboardController = catchAsync(async (_req: Request, res: Response) =>
  sendResponse(res, 200, 'Manager dashboard retrieved', await managerDashboard()));
export const memberDashboardController = catchAsync(async (req: Request, res: Response) =>
  sendResponse(res, 200, 'Member dashboard retrieved', await memberDashboard(String(req.params.memberId))));
