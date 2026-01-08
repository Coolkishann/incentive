/**
 * DATABASE CONNECTION
 * -----------------------------
 * Central Prisma client instance
 *
 * Why this file exists:
 * - Prevents multiple Prisma instances in dev
 * - Safe for Next.js hot reload
 * - Used by all API routes & services
 */

import { PrismaClient } from "@prisma/client";

// Global type for Prisma (Next.js dev hot reload fix)
const globalForPrisma = global as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

// Cache Prisma client in dev
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}


// Kishan_146_#