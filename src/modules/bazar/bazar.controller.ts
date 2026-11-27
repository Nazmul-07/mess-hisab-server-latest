import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { createBazar, deleteBazar, getBazar, listBazar, updateBazar } from './bazar.service.js';

export const createBazarController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 201, 'Bazar entry created', await createBazar(req.body)));
export const listBazarController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Bazar entries retrieved', await listBazar(req.query)));
export const getBazarController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Bazar entry retrieved', await getBazar(String(req.params.id))));
export const updateBazarController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Bazar entry updated', await updateBazar(String(req.params.id), req.body)));
export const deleteBazarController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Bazar entry deleted', await deleteBazar(String(req.params.id))));
