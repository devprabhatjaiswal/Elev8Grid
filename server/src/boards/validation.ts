
import { z } from 'zod';

export const createBoardSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
  })
  .strict();

export const updateBoardSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    expectedRevision: z.number().int().nonnegative(),
  })
  .strict();

export const archiveBoardSchema = z
  .object({
    expectedRevision: z.number().int().nonnegative(),
  })
  .strict();

export const restoreBoardSchema = archiveBoardSchema;

export const boardQuerySchema = z
  .object({
    archived: z.enum(['true', 'false']).optional(),
  })
  .strict();

export const boardIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(100);
