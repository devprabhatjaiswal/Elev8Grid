
import { Prisma } from '@prisma/client';

import { getDb } from '../db.js';

import {
  hasPermission,
  PERMISSIONS,
} from '../workspaces/permissions.js';

export class BoardError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'BoardError';
  }
}

const transactionOptions = {
  isolationLevel:
    Prisma.TransactionIsolationLevel.Serializable,

  maxWait: 10000,
  timeout: 20000,
};

type TransactionClient = Prisma.TransactionClient;

async function requireManageBoards(
  tx: TransactionClient,
  workspaceId: string,
  userId: string
) {
  const membership = await tx.membership.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
  });

  if (
    !membership ||
    !hasPermission(
      membership.role,
      PERMISSIONS.MANAGE_BOARDS
    )
  ) {
    throw new BoardError(
      403,
      'Insufficient permissions'
    );
  }

  return membership;
}

async function getBoardForMutation(
  tx: TransactionClient,
  boardId: string,
  userId: string
) {
  const board = await tx.board.findFirst({
    where: {
      id: boardId,
      workspace: {
        members: {
          some: {
            userId,
          },
        },
      },
    },
  });

  if (!board) {
    throw new BoardError(
      404,
      'Board not found'
    );
  }

  await requireManageBoards(
    tx,
    board.workspaceId,
    userId
  );

  return board;
}

function verifyRevision(
  currentRevision: number,
  expectedRevision: number
) {
  if (currentRevision !== expectedRevision) {
    throw new BoardError(
      409,
      'Board has changed. Refresh and try again.'
    );
  }
}

export async function listBoards(
  workspaceId: string,
  userId: string,
  archived = false
) {
  return getDb().board.findMany({
    where: {
      workspaceId,

      workspace: {
        members: {
          some: {
            userId,
          },
        },
      },

      archivedAt: archived
        ? { not: null }
        : null,
    },

    orderBy: [
      { name: 'asc' },
      { id: 'asc' },
    ],
  });
}

export async function createBoard(
  workspaceId: string,
  userId: string,
  name: string
) {
  return getDb().$transaction(
    async (tx) => {
      await requireManageBoards(
        tx,
        workspaceId,
        userId
      );

      const board = await tx.board.create({
        data: {
          workspaceId,
          name,

          lists: {
            create: [
              {
                name: 'To Do',
                position: 0,
              },
              {
                name: 'In Progress',
                position: 1,
              },
              {
                name: 'Done',
                position: 2,
              },
            ],
          },
        },

        include: {
          lists: {
            orderBy: [
              { position: 'asc' },
              { id: 'asc' },
            ],
          },
        },
      });

      return board;
    },

    transactionOptions
  );
}

export async function getBoardDetails(
  boardId: string,
  userId: string
) {
  const board = await getDb().board.findFirst({
    where: {
      id: boardId,

      workspace: {
        members: {
          some: {
            userId,
          },
        },
      },
    },

    include: {
      lists: {
        where: {
          archivedAt: null,
        },

        orderBy: [
          { position: 'asc' },
          { id: 'asc' },
        ],

        include: {
          cards: {
            where: {
              archivedAt: null,
            },

            orderBy: [
              { position: 'asc' },
              { id: 'asc' },
            ],
          },
        },
      },
    },
  });

  if (!board) {
    throw new BoardError(
      404,
      'Board not found'
    );
  }

  return board;
}

export async function updateBoard(
  boardId: string,
  userId: string,
  name: string,
  expectedRevision: number
) {
  return getDb().$transaction(
    async (tx) => {
      const board = await getBoardForMutation(
        tx,
        boardId,
        userId
      );

      if (board.archivedAt) {
        throw new BoardError(
          409,
          'Restore the board before editing it'
        );
      }

      verifyRevision(
        board.revision,
        expectedRevision
      );

      const result = await tx.board.updateMany({
        where: {
          id: boardId,
          revision: expectedRevision,
          archivedAt: null,
        },

        data: {
          name,

          revision: {
            increment: 1,
          },
        },
      });

      if (result.count !== 1) {
        throw new BoardError(
          409,
          'Board has changed. Refresh and try again.'
        );
      }

      return tx.board.findUniqueOrThrow({
        where: {
          id: boardId,
        },
      });
    },

    transactionOptions
  );
}

export async function archiveBoard(
  boardId: string,
  userId: string,
  expectedRevision: number
) {
  return getDb().$transaction(
    async (tx) => {
      const board = await getBoardForMutation(
        tx,
        boardId,
        userId
      );

      verifyRevision(
        board.revision,
        expectedRevision
      );

      if (board.archivedAt) {
        throw new BoardError(
          409,
          'Board is already archived'
        );
      }

      const result = await tx.board.updateMany({
        where: {
          id: boardId,
          revision: expectedRevision,
          archivedAt: null,
        },

        data: {
          archivedAt: new Date(),

          revision: {
            increment: 1,
          },
        },
      });

      if (result.count !== 1) {
        throw new BoardError(
          409,
          'Board has changed. Refresh and try again.'
        );
      }

      return tx.board.findUniqueOrThrow({
        where: {
          id: boardId,
        },
      });
    },

    transactionOptions
  );
}

export async function restoreBoard(
  boardId: string,
  userId: string,
  expectedRevision: number
) {
  return getDb().$transaction(
    async (tx) => {
      const board = await getBoardForMutation(
        tx,
        boardId,
        userId
      );

      verifyRevision(
        board.revision,
        expectedRevision
      );

      if (!board.archivedAt) {
        throw new BoardError(
          409,
          'Board is not archived'
        );
      }

      const result = await tx.board.updateMany({
        where: {
          id: boardId,
          revision: expectedRevision,

          archivedAt: {
            not: null,
          },
        },

        data: {
          archivedAt: null,

          revision: {
            increment: 1,
          },
        },
      });

      if (result.count !== 1) {
        throw new BoardError(
          409,
          'Board has changed. Refresh and try again.'
        );
      }

      return tx.board.findUniqueOrThrow({
        where: {
          id: boardId,
        },
      });
    },

    transactionOptions
  );
}
