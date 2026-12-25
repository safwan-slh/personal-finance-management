import { Prisma } from "@prisma/client";
import { AppError, ErrorCodes } from "@/lib/api-error";
import type { PaginationMeta } from "@/lib/api-response";
import { formatMoneyString } from "@/lib/decimal";
import { buildPaginationMeta } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import type {
  CreateTransferInput,
  ListTransfersQuery,
} from "@/lib/validations/transfer";
import { withTransaction } from "@/server/db/transaction";
import { assertOwnership } from "@/server/middleware/auth-guard";
import {
  extractSafeIpAddress,
  type RequestAuditContext,
} from "@/server/services/user.service";

export interface TransferWalletRef {
  id: string;
  name: string;
  currency: string;
  color: string | null;
  icon: string | null;
}

export interface TransferDto {
  id: string;
  fromWalletId: string;
  toWalletId: string;
  fromWallet: TransferWalletRef;
  toWallet: TransferWalletRef;
  amount: string;
  currency: string;
  description: string | null;
  transferDate: string;
  createdAt: string;
  updatedAt: string;
}

const TRANSFER_SELECT = {
  id: true,
  userId: true,
  fromWalletId: true,
  toWalletId: true,
  amount: true,
  description: true,
  transferDate: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
  fromWallet: {
    select: {
      id: true,
      name: true,
      currency: true,
      color: true,
      icon: true,
    },
  },
  toWallet: {
    select: {
      id: true,
      name: true,
      currency: true,
      color: true,
      icon: true,
    },
  },
} satisfies Prisma.TransferSelect;

type TransferRow = Prisma.TransferGetPayload<{
  select: typeof TRANSFER_SELECT;
}>;

function toTransferDto(row: TransferRow): TransferDto {
  return {
    id: row.id,
    fromWalletId: row.fromWalletId,
    toWalletId: row.toWalletId,
    fromWallet: row.fromWallet,
    toWallet: row.toWallet,
    amount: formatMoneyString(row.amount),
    currency: row.fromWallet.currency,
    description: row.description,
    transferDate: row.transferDate.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function parseEndDateInclusive(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T23:59:59.999Z`);
  }
  return new Date(value);
}

async function getOwnedTransferRow(
  userId: string,
  transferId: string
): Promise<TransferRow> {
  const row = await prisma.transfer.findUnique({
    where: { id: transferId },
    select: TRANSFER_SELECT,
  });

  if (!row || row.deletedAt !== null) {
    throw new AppError(ErrorCodes.NOT_FOUND, "ไม่พบรายการโอนเงินที่ต้องการ", 404);
  }

  assertOwnership(row.userId, userId, "ไม่พบรายการโอนเงินที่ต้องการ");
  return row;
}

export async function listTransfers(
  userId: string,
  query: ListTransfersQuery
): Promise<{ items: TransferDto[]; meta: PaginationMeta }> {
  const andConditions: Prisma.TransferWhereInput[] = [];

  if (query.walletId) {
    andConditions.push({
      OR: [{ fromWalletId: query.walletId }, { toWalletId: query.walletId }],
    });
  }

  if (query.search) {
    andConditions.push({
      OR: [
        { description: { contains: query.search, mode: "insensitive" } },
        { fromWallet: { name: { contains: query.search, mode: "insensitive" } } },
        { toWallet: { name: { contains: query.search, mode: "insensitive" } } },
      ],
    });
  }

  const where: Prisma.TransferWhereInput = {
    userId,
    deletedAt: null,
    ...(query.fromWalletId ? { fromWalletId: query.fromWalletId } : {}),
    ...(query.toWalletId ? { toWalletId: query.toWalletId } : {}),
    ...(query.startDate || query.endDate
      ? {
          transferDate: {
            ...(query.startDate ? { gte: new Date(query.startDate) } : {}),
            ...(query.endDate
              ? { lte: parseEndDateInclusive(query.endDate) }
              : {}),
          },
        }
      : {}),
    ...(andConditions.length > 0 ? { AND: andConditions } : {}),
  };

  const orderBy: Prisma.TransferOrderByWithRelationInput[] =
    query.sortBy === "amount"
      ? [{ amount: query.sortOrder }, { createdAt: "desc" }]
      : query.sortBy === "createdAt"
        ? [{ createdAt: query.sortOrder }]
        : [{ transferDate: query.sortOrder }, { createdAt: "desc" }];

  const skip = (query.page - 1) * query.limit;

  const [rows, total] = await Promise.all([
    prisma.transfer.findMany({
      where,
      select: TRANSFER_SELECT,
      orderBy,
      skip,
      take: query.limit,
    }),
    prisma.transfer.count({ where }),
  ]);

  return {
    items: rows.map(toTransferDto),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getTransferById(
  userId: string,
  transferId: string
): Promise<TransferDto> {
  const row = await getOwnedTransferRow(userId, transferId);
  return toTransferDto(row);
}

export interface CreateTransferOptions {
  idempotencyKey?: string;
  auditContext?: RequestAuditContext;
}

export interface CreateTransferResult {
  transfer: TransferDto;
  idempotentReplay: boolean;
}

/**
 * Create a wallet-to-wallet transfer atomically inside a Prisma transaction.
 * Enforces: distinct wallets, same owner (404 on mismatch), active wallets,
 * matching currency, positive Decimal amount, and idempotency protection.
 * Transfers are never counted as Income or Expense.
 */
export async function createTransfer(
  userId: string,
  input: CreateTransferInput,
  options?: CreateTransferOptions
): Promise<CreateTransferResult> {
  if (input.fromWalletId === input.toWalletId) {
    throw new AppError(
      ErrorCodes.VALIDATION_ERROR,
      "กระเป๋าเงินต้นทางและปลายทางต้องไม่ซ้ำกัน",
      400
    );
  }

  const idempotencyKey = options?.idempotencyKey;

  if (idempotencyKey) {
    const existing = await prisma.transfer.findUnique({
      where: {
        userId_idempotencyKey: {
          userId,
          idempotencyKey,
        },
      },
      select: TRANSFER_SELECT,
    });

    if (existing) {
      return {
        transfer: toTransferDto(existing),
        idempotentReplay: true,
      };
    }
  }

  try {
    const created = await withTransaction(async (tx) => {
      const [fromWallet, toWallet] = await Promise.all([
        tx.wallet.findUnique({
          where: { id: input.fromWalletId },
          select: { id: true, userId: true, currency: true, isActive: true },
        }),
        tx.wallet.findUnique({
          where: { id: input.toWalletId },
          select: { id: true, userId: true, currency: true, isActive: true },
        }),
      ]);

      assertOwnership(
        fromWallet?.userId,
        userId,
        "ไม่พบกระเป๋าเงินต้นทางที่ต้องการ"
      );
      assertOwnership(
        toWallet?.userId,
        userId,
        "ไม่พบกระเป๋าเงินปลายทางที่ต้องการ"
      );

      if (!fromWallet!.isActive) {
        throw new AppError(
          ErrorCodes.CONFLICT,
          "ไม่สามารถโอนเงินออกจากกระเป๋าเงินที่ปิดใช้งานแล้วได้",
          409
        );
      }

      if (!toWallet!.isActive) {
        throw new AppError(
          ErrorCodes.CONFLICT,
          "ไม่สามารถโอนเงินเข้ากระเป๋าเงินที่ปิดใช้งานแล้วได้",
          409
        );
      }

      if (fromWallet!.currency !== toWallet!.currency) {
        throw new AppError(
          ErrorCodes.VALIDATION_ERROR,
          `ไม่สามารถโอนเงินข้ามสกุลเงินได้ (${fromWallet!.currency} → ${toWallet!.currency})`,
          400
        );
      }

      const row = await tx.transfer.create({
        data: {
          userId,
          fromWalletId: input.fromWalletId,
          toWalletId: input.toWalletId,
          amount: new Prisma.Decimal(input.amount),
          description: input.description ?? null,
          transferDate: new Date(input.transferDate),
          idempotencyKey: idempotencyKey ?? null,
        },
        select: TRANSFER_SELECT,
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: "TRANSFER_CREATED",
          entityType: "TRANSFER",
          entityId: row.id,
          metadata: {
            fromWalletId: row.fromWalletId,
            toWalletId: row.toWalletId,
            amount: formatMoneyString(row.amount),
            currency: fromWallet!.currency,
          },
          ipAddress: extractSafeIpAddress(options?.auditContext?.ipAddress),
          userAgent: options?.auditContext?.userAgent ?? null,
        },
      });

      return row;
    });

    return {
      transfer: toTransferDto(created),
      idempotentReplay: false,
    };
  } catch (error) {
    if (
      idempotencyKey &&
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await prisma.transfer.findUnique({
        where: {
          userId_idempotencyKey: {
            userId,
            idempotencyKey,
          },
        },
        select: TRANSFER_SELECT,
      });

      if (existing) {
        return {
          transfer: toTransferDto(existing),
          idempotentReplay: true,
        };
      }
    }
    throw error;
  }
}

/**
 * Soft-delete (reverse) a transfer atomically so both wallet balances are
 * restored while preserving financial audit history.
 */
export async function deleteTransfer(
  userId: string,
  transferId: string,
  auditContext?: RequestAuditContext
): Promise<{ id: string; deleted: true }> {
  const existing = await getOwnedTransferRow(userId, transferId);

  await withTransaction(async (tx) => {
    await tx.transfer.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "TRANSFER_DELETED",
        entityType: "TRANSFER",
        entityId: existing.id,
        metadata: {
          fromWalletId: existing.fromWalletId,
          toWalletId: existing.toWalletId,
          amount: formatMoneyString(existing.amount),
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });
  });

  return { id: existing.id, deleted: true };
}
