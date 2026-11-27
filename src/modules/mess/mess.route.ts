import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { messPatchSchema, messSetupSchema } from './mess.validation.js';
import { getMessController, setupMessController, updateMessController } from './mess.controller.js';

export const messRouter = Router();
messRouter.get('/', getMessController);
messRouter.patch('/', validate({ body: messPatchSchema }), updateMessController);
messRouter.post('/setup', validate({ body: messSetupSchema }), setupMessController);
