import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { createMemberController, getMemberController, listMembersController, setMemberStatusController, softDeleteMemberController, updateMemberController } from './member.controller.js';
import { memberCreateSchema, memberPatchSchema, memberParamsSchema, memberQuerySchema, memberStatusSchema } from './member.validation.js';

export const memberRouter = Router();
memberRouter.post('/', validate({ body: memberCreateSchema }), createMemberController);
memberRouter.get('/', validate({ query: memberQuerySchema }), listMembersController);
memberRouter.get('/:id', validate({ params: memberParamsSchema }), getMemberController);
memberRouter.patch('/:id', validate({ params: memberParamsSchema, body: memberPatchSchema }), updateMemberController);
memberRouter.patch('/:id/status', validate({ params: memberParamsSchema, body: memberStatusSchema }), setMemberStatusController);
memberRouter.delete('/:id', validate({ params: memberParamsSchema }), softDeleteMemberController);
