import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { objectIdSchema } from '../member/member.validation.js';
import { z } from 'zod';
import { managerDashboardController, memberDashboardController } from './dashboard.controller.js';

export const dashboardRouter = Router();
dashboardRouter.get('/manager', managerDashboardController);
dashboardRouter.get('/member/:memberId', validate({ params: z.object({ memberId: objectIdSchema }) }), memberDashboardController);
