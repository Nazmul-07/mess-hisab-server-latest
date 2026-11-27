import type { ErrorRequestHandler } from 'express';
import { AppError } from '../shared/AppError.js';

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof AppError ? error.message : 'Something went wrong';
  const errors = error instanceof AppError ? error.errors : [];
  if (statusCode === 500) console.error(error);
  res.status(statusCode).json({ success: false, message, errors });
};
