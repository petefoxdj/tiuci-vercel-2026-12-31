import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  tiuciPrisma?: PrismaClient;
};

export function getPrisma(): PrismaClient | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  if (!globalForPrisma.tiuciPrisma) {
    const adapter = new PrismaPg({ connectionString });
    globalForPrisma.tiuciPrisma = new PrismaClient({ adapter });
  }

  return globalForPrisma.tiuciPrisma;
}
