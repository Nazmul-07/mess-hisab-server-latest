import type { Request, Response } from 'express';
import { sendResponse } from '../../shared/sendResponse.js';
import { catchAsync } from '../../shared/catchAsync.js';
import { getMess, setupMess, updateMess } from './mess.service.js';

export const getMessController = catchAsync(async (_req: Request, res: Response) => {
  sendResponse(res, 200, 'Mess retrieved successfully', await getMess());
});

export const setupMessController = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, 201, 'Mess setup successfully', await setupMess(req.body));
});

export const updateMessController = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, 200, 'Mess updated successfully', await updateMess(req.body));
});
