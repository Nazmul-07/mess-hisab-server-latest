import type { Request } from 'express';

export type ValidatedRequest = Request & {
  body: Record<string, unknown>;
  query: Record<string, unknown>;
  params: Record<string, unknown>;
};
