
import { getDb } from '../src/db.js';

const db = getDb();

async function main() {
  console.log('Starting Elev8Grid database seeding...');

  await db.$transaction(
    async (tx) => {
      // Create demo user
      const user = await tx.user.upsert({
        where: {
          email: 'seed-owner@example.invalid',
        },
        update: {},
        create: {
          name: 'Demo owner',
          email: 'seed-owner@example.invalid',
        },
      });

      // Create demo workspace
      const workspace = await tx.workspace.upsert({
        where: {
          id: 'demo-workspace',
        },
        update: {},
        create: {
          id: 'demo-workspace',
          name: 'Demo workspace',
        },
      });

      // Assign workspace owner
      await tx.membership.upsert({
        where: {
          workspaceId_userId: {
            workspaceId: workspace.id,
            userId: user.id,
          },
        },
        update: {},
        create: {
          workspaceId: workspace.id,
          userId: user.id,
          role: 'OWNER',
        },
      });

      // Create demo board
      const board = await tx.board.upsert({
        where: {
          id: 'demo-board',
        },
        update: {},
        create: {
          id: 'demo-board',
          workspaceId: workspace.id,
          name: 'Project planning',
        },
      });

      // Create board columns
      const lists = [
        'To do',
        'In progress',
        'Done',
      ];

      for (let i = 0; i < lists.length; i++) {
        await tx.boardList.upsert({
          where: {
            id: `demo-list-${i}`,
          },
          update: {},
          create: {
            id: `demo-list-${i}`,
            boardId: board.id,
            name: lists[i],
            position: i,
          },
        });
      }

      // Define sample tasks
      const tasks = [
        {
          title: 'Define workspace permissions',
          list: 0,
          position: 0,
        },
        {
          title: 'Design database schema',
          list: 0,
          position: 1,
        },
        {
          title: 'Build board layout',
          list: 1,
          position: 0,
        },
        {
          title: 'Set up project repository',
          list: 2,
          position: 0,
        },
        {
          title: 'Define project scope',
          list: 2,
          position: 1,
        },
      ];

      // Insert sample tasks
      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];

        await tx.card.upsert({
          where: {
            id: `demo-card-${i}`,
          },
          update: {},
          create: {
            id: `demo-card-${i}`,
            listId: `demo-list-${task.list}`,
            title: task.title,
            position: task.position,
          },
        });
      }
    },
    {
      maxWait: 15000,
      timeout: 60000,
    }
  );

  console.log(
    'Demo database seeded. No login credentials created.'
  );
}

main()
  .catch((error) => {
    console.error('Database seeding failed:');
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
