
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { getDb } from '../src/db.js';

const db = getDb();

async function main() {
  const workspaceId = randomUUID();

  try {
    await db.workspace.create({
      data: {
        id: workspaceId,
        name: 'Database integration test',
        boards: {
          create: {
            name: 'Test board',
            lists: {
              create: {
                name: 'Test list',
                position: 0,
                cards: {
                  create: {
                    title: 'Persisted card',
                    position: 0,
                  },
                },
              },
            },
          },
        },
      },
    });

    const workspace = await db.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        boards: {
          include: {
            lists: {
              include: {
                cards: true,
              },
            },
          },
        },
      },
    });

    assert.ok(workspace);

    assert.equal(
      workspace.boards[0].lists[0].cards[0].title,
      'Persisted card'
    );

    console.log(
      'Database write/read and relationships passed.'
    );
  } finally {
    await db.workspace.deleteMany({
      where: { id: workspaceId },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
