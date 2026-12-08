
import { Prisma } from '@prisma/client';
import type { Response, NextFunction } from 'express';

import { getDb } from '../db.js';

export class WorkspaceError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'WorkspaceError';
  }
}

export async function workspaceTransaction<T>(
  operation: (
    tx: Prisma.TransactionClient
  ) => Promise<T>
): Promise<T> {
  return getDb().$transaction(operation, {
    isolationLevel:
      Prisma.TransactionIsolationLevel.Serializable,
    maxWait: 15000,
    timeout: 30000,
  });
}

export async function lockWorkspace(
  tx: Prisma.TransactionClient,
  workspaceId: string
): Promise<void> {
  const rows = await tx.$queryRaw<{ id: string }[]>`
    SELECT "id"
    FROM "Workspace"
    WHERE "id" = ${workspaceId}
    FOR UPDATE
  `;

  if (rows.length === 0) {
    throw new WorkspaceError(
      404,
      'Workspace not found'
    );
  }
}

export function handleWorkspaceError(
  error: unknown,
  res: Response,
  next: NextFunction
): void {
  if (error instanceof WorkspaceError) {
    res.status(error.status).json({
      error: error.message,
    });
    return;
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError
  ) {
    if (
      error.code === 'P2034' ||
      error.code === 'P2002'
    ) {
      res.status(409).json({
        error: 'Concurrent operation detected. Please retry.',
      });
      return;
    }

    if (error.code === 'P2025') {
      res.status(404).json({
        error: 'Requested record not found',
      });
      return;
    }
  }

  next(error);
}
