import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { createBulkMeals, createMeal, deleteMeal, getMeal, listMeals, updateMeal } from './meal.service.js';

export const createMealController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 201, 'Meal record created', await createMeal(req.body)));
export const bulkMealController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 201, 'Meal records created', await createBulkMeals(req.body.meals)));
export const listMealController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Meal records retrieved', await listMeals(req.query)));
export const getMealController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Meal record retrieved', await getMeal(String(req.params.id))));
export const updateMealController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Meal record updated', await updateMeal(String(req.params.id), req.body)));
export const deleteMealController = catchAsync(async (req: Request, res: Response) => sendResponse(res, 200, 'Meal record deleted', await deleteMeal(String(req.params.id))));
