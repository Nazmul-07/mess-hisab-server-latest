import type { RequestHandler } from 'express';
import { AppError } from '../shared/AppError.js';

export const notFoundMiddleware: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, 'Route not found'));
};
