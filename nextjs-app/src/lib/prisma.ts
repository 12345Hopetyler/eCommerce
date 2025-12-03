import { PrismaClient } from '@prisma/client';

// Create a singleton PrismaClient to avoid connection explosion in dev/hot-reload
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

export const prisma = global.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') global.prisma = prisma;
