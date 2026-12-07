
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

let client: PrismaClient | undefined;

export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing');
  }

  return client ??= new PrismaClient();
}

export async function checkDatabase() {
  await getDb().$queryRaw`SELECT 1`;
}
