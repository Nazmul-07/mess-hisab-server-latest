import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { getSettings, updateSettings } from './settings.service.js';

export const getSettingsController = catchAsync(async (_req: Request, res: Response) =>
  sendResponse(res, 200, 'Settings retrieved', await getSettings()));
export const updateSettingsController = catchAsync(async (req: Request, res: Response) =>
  sendResponse(res, 200, 'Settings updated', await updateSettings(req.body)));
