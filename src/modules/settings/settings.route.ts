import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { getSettingsController, updateSettingsController } from './settings.controller.js';
import { settingsPatchSchema } from './settings.validation.js';

export const settingsRouter = Router();
settingsRouter.get('/', getSettingsController);
settingsRouter.patch('/', validate({ body: settingsPatchSchema }), updateSettingsController);
