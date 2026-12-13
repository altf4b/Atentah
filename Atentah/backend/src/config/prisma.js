import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

/**
 * Instância única do PrismaClient.
 * Em desenvolvimento usamos um cache no objeto global para evitar
 * múltiplas conexões durante o hot reload do nodemon.
 */
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__atentahPrisma ??
  new PrismaClient({
    log: env.isProduction ? ['error'] : ['warn', 'error'],
  });

if (!env.isProduction) {
  globalForPrisma.__atentahPrisma = prisma;
}
