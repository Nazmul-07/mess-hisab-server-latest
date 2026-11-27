import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { bazarCreateSchema, bazarParamsSchema, bazarPatchSchema, bazarQuerySchema } from './bazar.validation.js';
import { createBazarController, deleteBazarController, getBazarController, listBazarController, updateBazarController } from './bazar.controller.js';

export const bazarRouter = Router();
bazarRouter.post('/', validate({ body: bazarCreateSchema }), createBazarController);
bazarRouter.get('/', validate({ query: bazarQuerySchema }), listBazarController);
bazarRouter.get('/:id', validate({ params: bazarParamsSchema }), getBazarController);
bazarRouter.patch('/:id', validate({ params: bazarParamsSchema, body: bazarPatchSchema }), updateBazarController);
bazarRouter.delete('/:id', validate({ params: bazarParamsSchema }), deleteBazarController);
