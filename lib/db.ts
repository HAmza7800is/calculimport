/**
 * Cliente de Prisma compartido por toda la aplicación.
 *
 * En desarrollo, Next.js recarga los módulos constantemente; para no abrir
 * una conexión nueva en cada recarga, se guarda la instancia en globalThis.
 */
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
