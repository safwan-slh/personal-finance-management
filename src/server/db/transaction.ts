import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type DbTransactionClient = Prisma.TransactionClient;

export interface TransactionOptions {
  maxWait?: number;
  timeout?: number;
  isolationLevel?: Prisma.TransactionIsolationLevel;
}

/**
 * Execute multi-step financial operations atomically inside a Prisma transaction.
 */
export async function withTransaction<T>(
  callback: (tx: DbTransactionClient) => Promise<T>,
  options?: TransactionOptions
): Promise<T> {
  return prisma.$transaction(callback, {
    maxWait: options?.maxWait ?? 5000,
    timeout: options?.timeout ?? 15000,
    isolationLevel: options?.isolationLevel,
  });
}
