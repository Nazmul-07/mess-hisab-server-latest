import type { Request, Response } from 'express';
import { catchAsync } from '../../shared/catchAsync.js';
import { sendResponse } from '../../shared/sendResponse.js';
import { createMember, getMember, listMembers, setMemberStatus, softDeleteMember, updateMember } from './member.service.js';

export const createMemberController = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, 201, 'Member created successfully', await createMember(req.body));
});
export const listMembersController = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, 200, 'Members retrieved successfully', await listMembers(req.query as never));
});
export const getMemberController = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, 200, 'Member retrieved successfully', await getMember(String(req.params.id)));
});
export const updateMemberController = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, 200, 'Member updated successfully', await updateMember(String(req.params.id), req.body));
});
export const setMemberStatusController = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, 200, 'Member status updated successfully', await setMemberStatus(String(req.params.id), req.body.status, req.body.leavingDate));
});
export const softDeleteMemberController = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, 200, 'Member deactivated successfully', await softDeleteMember(String(req.params.id)));
});
