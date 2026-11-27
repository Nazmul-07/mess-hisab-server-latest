import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { bulkMealController, createMealController, deleteMealController, getMealController, listMealController, updateMealController } from './meal.controller.js';
import { mealBulkSchema, mealCreateSchema, mealParamsSchema, mealPatchSchema, mealQuerySchema } from './meal.validation.js';

export const mealRouter = Router();
mealRouter.post('/', validate({ body: mealCreateSchema }), createMealController);
mealRouter.post('/bulk', validate({ body: mealBulkSchema }), bulkMealController);
mealRouter.get('/', validate({ query: mealQuerySchema }), listMealController);
mealRouter.get('/:id', validate({ params: mealParamsSchema }), getMealController);
mealRouter.patch('/:id', validate({ params: mealParamsSchema, body: mealPatchSchema }), updateMealController);
mealRouter.delete('/:id', validate({ params: mealParamsSchema }), deleteMealController);
