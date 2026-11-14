/**
 * Prisma Client Singleton & Connection Wrapper
 * Allows headless fallback when PostgreSQL is not connected during local unit tests.
 */

let prismaInstance = null;

export async function getPrisma() {
  if (prismaInstance) return prismaInstance;

  try {
    const { PrismaClient } = await import("@prisma/client");
    if (process.env.DATABASE_URL) {
      if (process.env.NODE_ENV === "production") {
        prismaInstance = new PrismaClient();
      } else {
        if (!global.__prisma) {
          global.__prisma = new PrismaClient();
        }
        prismaInstance = global.__prisma;
      }
      return prismaInstance;
    }
  } catch {
    // Falls back gracefully if Prisma client is not yet generated or DB is offline
  }

  return null;
}

export function getPrismaClient() {
  if (prismaInstance) return prismaInstance;
  if (global.__prisma) return global.__prisma;
  return null;
}

export default getPrisma;
