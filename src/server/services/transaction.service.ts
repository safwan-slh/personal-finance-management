import {
  Prisma,
  type CategoryType,
  type TransactionType,
} from "@prisma/client";
import { AppError, ErrorCodes } from "@/lib/api-error";
import type { PaginationMeta } from "@/lib/api-response";
import { formatMoneyString } from "@/lib/decimal";
import { buildPaginationMeta } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import type {
  CreateTransactionInput,
  ListTransactionsQuery,
  UpdateTransactionInput,
} from "@/lib/validations/transaction";
import { withTransaction } from "@/server/db/transaction";
import { assertOwnership } from "@/server/middleware/auth-guard";
import {
  extractSafeIpAddress,
  type RequestAuditContext,
} from "@/server/services/user.service";

export interface TransactionDto {
  id: string;
  type: TransactionType;
  amount: string;
  description: string | null;
  note: string | null;
  transactionDate: string;
  walletId: string;
  wallet: {
    id: string;
    name: string;
    currency: string;
    color: string | null;
    icon: string | null;
  };
  categoryId: string | null;
  category: {
    id: string;
    name: string;
    type: CategoryType;
    icon: string | null;
    color: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

const TRANSACTION_SELECT = {
  id: true,
  userId: true,
  type: true,
  amount: true,
  description: true,
  note: true,
  transactionDate: true,
  walletId: true,
  categoryId: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
  wallet: {
    select: {
      id: true,
      name: true,
      currency: true,
      color: true,
      icon: true,
    },
  },
  category: {
    select: {
      id: true,
      name: true,
      type: true,
      icon: true,
      color: true,
    },
  },
} satisfies Prisma.TransactionSelect;

type TransactionRow = Prisma.TransactionGetPayload<{
  select: typeof TRANSACTION_SELECT;
}>;

function toTransactionDto(row: TransactionRow): TransactionDto {
  return {
    id: row.id,
    type: row.type,
    amount: formatMoneyString(row.amount),
    description: row.description,
    note: row.note,
    transactionDate: row.transactionDate.toISOString(),
    walletId: row.walletId,
    wallet: row.wallet,
    categoryId: row.categoryId,
    category: row.category,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * Normalize date-only filter strings (YYYY-MM-DD) so endDate covers the full day.
 */
function parseEndDateInclusive(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T23:59:59.999Z`);
  }
  return new Date(value);
}

async function verifyOwnedActiveWallet(
  tx: Prisma.TransactionClient,
  userId: string,
  walletId: string
): Promise<void> {
  const wallet = await tx.wallet.findUnique({
    where: { id: walletId },
    select: { id: true, userId: true, isActive: true },
  });

  assertOwnership(wallet?.userId, userId, "ไม่พบกระเป๋าเงินที่ต้องการ");

  if (!wallet!.isActive) {
    throw new AppError(
      ErrorCodes.CONFLICT,
      "ไม่สามารถบันทึกรายการในกระเป๋าเงินที่ปิดใช้งานแล้วได้",
      409
    );
  }
}

async function verifyCategoryForTransaction(
  tx: Prisma.TransactionClient,
  userId: string,
  categoryId: string,
  transactionType: TransactionType
): Promise<void> {
  const category = await tx.category.findUnique({
    where: { id: categoryId },
    select: {
      id: true,
      userId: true,
      type: true,
      isSystem: true,
      isActive: true,
    },
  });

  if (!category) {
    throw new AppError(ErrorCodes.NOT_FOUND, "ไม่พบหมวดหมู่ที่ต้องการ", 404);
  }

  if (!category.isSystem) {
    assertOwnership(category.userId, userId, "ไม่พบหมวดหมู่ที่ต้องการ");
  }

  if (!category.isActive) {
    throw new AppError(
      ErrorCodes.CONFLICT,
      "ไม่สามารถใช้หมวดหมู่ที่ปิดใช้งานแล้วได้",
      409
    );
  }

  if (category.type !== transactionType) {
    throw new AppError(
      ErrorCodes.VALIDATION_ERROR,
      transactionType === "INCOME"
        ? "ไม่สามารถใช้หมวดหมู่รายจ่ายกับรายการรายรับได้"
        : "ไม่สามารถใช้หมวดหมู่รายรับกับรายการรายจ่ายได้",
      400
    );
  }
}

async function getOwnedTransactionRow(
  userId: string,
  transactionId: string
): Promise<TransactionRow> {
  const row = await prisma.transaction.findUnique({
    where: { id: transactionId },
    select: TRANSACTION_SELECT,
  });

  if (!row || row.deletedAt !== null) {
    throw new AppError(ErrorCodes.NOT_FOUND, "ไม่พบรายการธุรกรรมที่ต้องการ", 404);
  }

  assertOwnership(row.userId, userId, "ไม่พบรายการธุรกรรมที่ต้องการ");
  return row;
}

export async function listTransactions(
  userId: string,
  query: ListTransactionsQuery
): Promise<{ items: TransactionDto[]; meta: PaginationMeta }> {
  const where: Prisma.TransactionWhereInput = {
    userId,
    deletedAt: null,
    ...(query.type ? { type: query.type } : {}),
    ...(query.walletId ? { walletId: query.walletId } : {}),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.startDate || query.endDate
      ? {
          transactionDate: {
            ...(query.startDate ? { gte: new Date(query.startDate) } : {}),
            ...(query.endDate
              ? { lte: parseEndDateInclusive(query.endDate) }
              : {}),
          },
        }
      : {}),
    ...(query.minAmount !== undefined || query.maxAmount !== undefined
      ? {
          amount: {
            ...(query.minAmount !== undefined
              ? { gte: new Prisma.Decimal(query.minAmount) }
              : {}),
            ...(query.maxAmount !== undefined
              ? { lte: new Prisma.Decimal(query.maxAmount) }
              : {}),
          },
        }
      : {}),
    ...(query.search
      ? {
          OR: [
            { description: { contains: query.search, mode: "insensitive" } },
            { note: { contains: query.search, mode: "insensitive" } },
            {
              category: {
                name: { contains: query.search, mode: "insensitive" },
              },
            },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.TransactionOrderByWithRelationInput[] =
    query.sortBy === "amount"
      ? [{ amount: query.sortOrder }, { createdAt: "desc" }]
      : query.sortBy === "createdAt"
        ? [{ createdAt: query.sortOrder }]
        : [{ transactionDate: query.sortOrder }, { createdAt: "desc" }];

  const skip = (query.page - 1) * query.limit;

  const [rows, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      select: TRANSACTION_SELECT,
      orderBy,
      skip,
      take: query.limit,
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    items: rows.map(toTransactionDto),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getTransactionById(
  userId: string,
  transactionId: string
): Promise<TransactionDto> {
  const row = await getOwnedTransactionRow(userId, transactionId);
  return toTransactionDto(row);
}

export interface CreateTransactionOptions {
  idempotencyKey?: string;
  auditContext?: RequestAuditContext;
}

export interface CreateTransactionResult {
  transaction: TransactionDto;
  idempotentReplay: boolean;
}

export async function createTransaction(
  userId: string,
  input: CreateTransactionInput,
  options?: CreateTransactionOptions
): Promise<CreateTransactionResult> {
  const idempotencyKey = options?.idempotencyKey;

  if (idempotencyKey) {
    const existing = await prisma.transaction.findUnique({
      where: {
        userId_idempotencyKey: {
          userId,
          idempotencyKey,
        },
      },
      select: TRANSACTION_SELECT,
    });

    if (existing) {
      return {
        transaction: toTransactionDto(existing),
        idempotentReplay: true,
      };
    }
  }

  try {
    const created = await withTransaction(async (tx) => {
      await verifyOwnedActiveWallet(tx, userId, input.walletId);

      if (input.categoryId) {
        await verifyCategoryForTransaction(
          tx,
          userId,
          input.categoryId,
          input.type
        );
      }

      const row = await tx.transaction.create({
        data: {
          userId,
          walletId: input.walletId,
          categoryId: input.categoryId ?? null,
          type: input.type,
          amount: new Prisma.Decimal(input.amount),
          description: input.description ?? null,
          note: input.note ?? null,
          transactionDate: new Date(input.transactionDate),
          idempotencyKey: idempotencyKey ?? null,
        },
        select: TRANSACTION_SELECT,
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: "TRANSACTION_CREATED",
          entityType: "TRANSACTION",
          entityId: row.id,
          metadata: {
            type: row.type,
            walletId: row.walletId,
            categoryId: row.categoryId,
            amount: formatMoneyString(row.amount),
          },
          ipAddress: extractSafeIpAddress(options?.auditContext?.ipAddress),
          userAgent: options?.auditContext?.userAgent ?? null,
        },
      });

      return row;
    });

    return {
      transaction: toTransactionDto(created),
      idempotentReplay: false,
    };
  } catch (error) {
    if (
      idempotencyKey &&
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await prisma.transaction.findUnique({
        where: {
          userId_idempotencyKey: {
            userId,
            idempotencyKey,
          },
        },
        select: TRANSACTION_SELECT,
      });

      if (existing) {
        return {
          transaction: toTransactionDto(existing),
          idempotentReplay: true,
        };
      }
    }
    throw error;
  }
}

export async function updateTransaction(
  userId: string,
  transactionId: string,
  input: UpdateTransactionInput,
  auditContext?: RequestAuditContext
): Promise<TransactionDto> {
  const existing = await getOwnedTransactionRow(userId, transactionId);

  const updated = await withTransaction(async (tx) => {
    if (input.walletId !== undefined && input.walletId !== existing.walletId) {
      await verifyOwnedActiveWallet(tx, userId, input.walletId);
    }

    if (input.categoryId !== undefined && input.categoryId !== null) {
      await verifyCategoryForTransaction(
        tx,
        userId,
        input.categoryId,
        existing.type
      );
    }

    const data: Prisma.TransactionUpdateInput = {};
    if (input.amount !== undefined) {
      data.amount = new Prisma.Decimal(input.amount);
    }
    if (input.walletId !== undefined) {
      data.wallet = { connect: { id: input.walletId } };
    }
    if (input.categoryId !== undefined) {
      data.category =
        input.categoryId === null
          ? { disconnect: true }
          : { connect: { id: input.categoryId } };
    }
    if (input.description !== undefined) {
      data.description = input.description;
    }
    if (input.note !== undefined) {
      data.note = input.note;
    }
    if (input.transactionDate !== undefined) {
      data.transactionDate = new Date(input.transactionDate);
    }

    const row = await tx.transaction.update({
      where: { id: transactionId },
      data,
      select: TRANSACTION_SELECT,
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "TRANSACTION_UPDATED",
        entityType: "TRANSACTION",
        entityId: row.id,
        metadata: {
          updatedFields: Object.keys(data),
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });

    return row;
  });

  return toTransactionDto(updated);
}

/**
 * Soft-delete a transaction so financial audit history is preserved while
 * excluding it from authoritative wallet balance calculations.
 */
export async function deleteTransaction(
  userId: string,
  transactionId: string,
  auditContext?: RequestAuditContext
): Promise<{ id: string; deleted: true }> {
  const existing = await getOwnedTransactionRow(userId, transactionId);

  await withTransaction(async (tx) => {
    await tx.transaction.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "TRANSACTION_DELETED",
        entityType: "TRANSACTION",
        entityId: existing.id,
        metadata: {
          type: existing.type,
          walletId: existing.walletId,
          amount: formatMoneyString(existing.amount),
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });
  });

  return { id: existing.id, deleted: true };
}
