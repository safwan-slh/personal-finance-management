import { Prisma, type TransactionType, type WalletType } from "@prisma/client";
import { WALLET_TYPE_MAP } from "@/constants/finance";
import { AppError, ErrorCodes } from "@/lib/api-error";
import {
  formatMoneyString,
  toDecimal,
  ZERO,
  type DecimalInput,
} from "@/lib/decimal";
import { buildPaginationMeta } from "@/lib/pagination";
import type { PaginationMeta } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import type {
  CreateWalletInput,
  ListWalletsQuery,
  ListWalletTransactionsQuery,
  UpdateWalletInput,
} from "@/lib/validations/wallet";
import { withTransaction } from "@/server/db/transaction";
import { assertOwnership } from "@/server/middleware/auth-guard";
import {
  extractSafeIpAddress,
  type RequestAuditContext,
} from "@/server/services/user.service";

export interface WalletBalanceBreakdown {
  openingBalance: string;
  totalIncome: string;
  totalExpense: string;
  totalTransferIn: string;
  totalTransferOut: string;
  balance: string;
}

export interface WalletDto {
  id: string;
  name: string;
  type: WalletType;
  currency: string;
  openingBalance: string;
  balance: string;
  color: string | null;
  icon: string | null;
  isDefault: boolean;
  isActive: boolean;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WalletDetailDto extends WalletDto {
  balanceBreakdown: WalletBalanceBreakdown;
  transactionCount: number;
}

export interface WalletBalanceDto extends WalletBalanceBreakdown {
  walletId: string;
  currency: string;
  calculatedAt: string;
}

export interface WalletTransactionItemDto {
  id: string;
  walletId: string;
  categoryId: string | null;
  category: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  } | null;
  type: TransactionType;
  amount: string;
  description: string | null;
  note: string | null;
  transactionDate: string;
  createdAt: string;
}

export interface WalletBalanceInputs {
  openingBalance: DecimalInput;
  totalIncome?: DecimalInput;
  totalExpense?: DecimalInput;
  totalTransferIn?: DecimalInput;
  totalTransferOut?: DecimalInput;
}

/**
 * Authoritative wallet balance formula per AGENTS.md Section 7.2:
 * Balance = Initial Balance + Income - Expense + Transfer In - Transfer Out
 */
export function calculateWalletBalance(
  inputs: WalletBalanceInputs
): WalletBalanceBreakdown {
  const opening = toDecimal(inputs.openingBalance);
  const income =
    inputs.totalIncome !== undefined ? toDecimal(inputs.totalIncome) : ZERO;
  const expense =
    inputs.totalExpense !== undefined ? toDecimal(inputs.totalExpense) : ZERO;
  const transferIn =
    inputs.totalTransferIn !== undefined
      ? toDecimal(inputs.totalTransferIn)
      : ZERO;
  const transferOut =
    inputs.totalTransferOut !== undefined
      ? toDecimal(inputs.totalTransferOut)
      : ZERO;

  const currentBalance = opening
    .plus(income)
    .minus(expense)
    .plus(transferIn)
    .minus(transferOut);

  return {
    openingBalance: formatMoneyString(opening),
    totalIncome: formatMoneyString(income),
    totalExpense: formatMoneyString(expense),
    totalTransferIn: formatMoneyString(transferIn),
    totalTransferOut: formatMoneyString(transferOut),
    balance: formatMoneyString(currentBalance),
  };
}

const WALLET_SELECT = {
  id: true,
  userId: true,
  name: true,
  type: true,
  currency: true,
  openingBalance: true,
  color: true,
  icon: true,
  isDefault: true,
  isActive: true,
  archivedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.WalletSelect;

type WalletRow = Prisma.WalletGetPayload<{ select: typeof WALLET_SELECT }>;

function toWalletDto(
  row: WalletRow,
  balanceBreakdown: WalletBalanceBreakdown
): WalletDto {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    currency: row.currency,
    openingBalance: balanceBreakdown.openingBalance,
    balance: balanceBreakdown.balance,
    color: row.color,
    icon: row.icon,
    isDefault: row.isDefault,
    isActive: row.isActive,
    archivedAt: row.archivedAt ? row.archivedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * Batch-calculate balance breakdowns for a set of wallets owned by userId
 * using Prisma groupBy aggregations to avoid N+1 queries.
 */
async function computeBalancesForWallets(
  userId: string,
  wallets: ReadonlyArray<Pick<WalletRow, "id" | "openingBalance">>
): Promise<Map<string, WalletBalanceBreakdown>> {
  const result = new Map<string, WalletBalanceBreakdown>();
  if (wallets.length === 0) {
    return result;
  }

  const walletIds = wallets.map((w) => w.id);

  const [txGroups, transferInGroups, transferOutGroups] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["walletId", "type"],
      where: {
        userId,
        walletId: { in: walletIds },
        deletedAt: null,
      },
      _sum: { amount: true },
    }),
    prisma.transfer.groupBy({
      by: ["toWalletId"],
      where: {
        userId,
        toWalletId: { in: walletIds },
        deletedAt: null,
      },
      _sum: { amount: true },
    }),
    prisma.transfer.groupBy({
      by: ["fromWalletId"],
      where: {
        userId,
        fromWalletId: { in: walletIds },
        deletedAt: null,
      },
      _sum: { amount: true },
    }),
  ]);

  const incomeMap = new Map<string, DecimalInput>();
  const expenseMap = new Map<string, DecimalInput>();
  for (const row of txGroups) {
    const sum = row._sum.amount ?? ZERO;
    if (row.type === "INCOME") {
      incomeMap.set(row.walletId, sum);
    } else if (row.type === "EXPENSE") {
      expenseMap.set(row.walletId, sum);
    }
  }

  const transferInMap = new Map<string, DecimalInput>();
  for (const row of transferInGroups) {
    transferInMap.set(row.toWalletId, row._sum.amount ?? ZERO);
  }

  const transferOutMap = new Map<string, DecimalInput>();
  for (const row of transferOutGroups) {
    transferOutMap.set(row.fromWalletId, row._sum.amount ?? ZERO);
  }

  for (const wallet of wallets) {
    result.set(
      wallet.id,
      calculateWalletBalance({
        openingBalance: wallet.openingBalance,
        totalIncome: incomeMap.get(wallet.id) ?? ZERO,
        totalExpense: expenseMap.get(wallet.id) ?? ZERO,
        totalTransferIn: transferInMap.get(wallet.id) ?? ZERO,
        totalTransferOut: transferOutMap.get(wallet.id) ?? ZERO,
      })
    );
  }

  return result;
}

async function getOwnedWalletRow(
  userId: string,
  walletId: string
): Promise<WalletRow> {
  const wallet = await prisma.wallet.findUnique({
    where: { id: walletId },
    select: WALLET_SELECT,
  });

  assertOwnership(wallet?.userId, userId, "ไม่พบกระเป๋าเงินที่ต้องการ");
  return wallet!;
}

export async function listWallets(
  userId: string,
  query: ListWalletsQuery
): Promise<WalletDto[]> {
  const where: Prisma.WalletWhereInput = {
    userId,
    ...(query.includeInactive ? {} : { isActive: true }),
    ...(query.type ? { type: query.type } : {}),
    ...(query.search
      ? {
          name: {
            contains: query.search,
            mode: "insensitive",
          },
        }
      : {}),
  };

  const wallets = await prisma.wallet.findMany({
    where,
    select: WALLET_SELECT,
    orderBy: [{ isActive: "desc" }, { isDefault: "desc" }, { createdAt: "asc" }],
  });

  const balanceMap = await computeBalancesForWallets(userId, wallets);

  return wallets.map((wallet) =>
    toWalletDto(
      wallet,
      balanceMap.get(wallet.id) ??
        calculateWalletBalance({ openingBalance: wallet.openingBalance })
    )
  );
}

export async function getWalletById(
  userId: string,
  walletId: string
): Promise<WalletDetailDto> {
  const wallet = await getOwnedWalletRow(userId, walletId);

  const [balanceMap, transactionCount] = await Promise.all([
    computeBalancesForWallets(userId, [wallet]),
    prisma.transaction.count({
      where: {
        userId,
        walletId: wallet.id,
        deletedAt: null,
      },
    }),
  ]);

  const breakdown =
    balanceMap.get(wallet.id) ??
    calculateWalletBalance({ openingBalance: wallet.openingBalance });

  return {
    ...toWalletDto(wallet, breakdown),
    balanceBreakdown: breakdown,
    transactionCount,
  };
}

export async function createWallet(
  userId: string,
  input: CreateWalletInput,
  auditContext?: RequestAuditContext
): Promise<WalletDto> {
  const typeMeta = WALLET_TYPE_MAP[input.type];
  const color = input.color ?? typeMeta.defaultColor;
  const icon = input.icon ?? typeMeta.defaultIcon;

  const created = await withTransaction(async (tx) => {
    const existingActiveCount = await tx.wallet.count({
      where: { userId, isActive: true },
    });

    const shouldBeDefault =
      input.isDefault !== undefined ? input.isDefault : existingActiveCount === 0;

    if (shouldBeDefault) {
      await tx.wallet.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const wallet = await tx.wallet.create({
      data: {
        userId,
        name: input.name,
        type: input.type,
        currency: input.currency,
        openingBalance: new Prisma.Decimal(input.openingBalance),
        color,
        icon,
        isDefault: shouldBeDefault,
        isActive: true,
      },
      select: WALLET_SELECT,
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "WALLET_CREATED",
        entityType: "WALLET",
        entityId: wallet.id,
        metadata: {
          name: wallet.name,
          type: wallet.type,
          currency: wallet.currency,
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });

    return wallet;
  });

  const breakdown = calculateWalletBalance({
    openingBalance: created.openingBalance,
  });

  return toWalletDto(created, breakdown);
}

export async function updateWallet(
  userId: string,
  walletId: string,
  input: UpdateWalletInput,
  auditContext?: RequestAuditContext
): Promise<WalletDto> {
  const existing = await getOwnedWalletRow(userId, walletId);

  if (input.currency !== undefined && input.currency !== existing.currency) {
    const [txCount, transferCount] = await Promise.all([
      prisma.transaction.count({
        where: { userId, walletId, deletedAt: null },
      }),
      prisma.transfer.count({
        where: {
          userId,
          deletedAt: null,
          OR: [{ fromWalletId: walletId }, { toWalletId: walletId }],
        },
      }),
    ]);

    if (txCount > 0 || transferCount > 0) {
      throw new AppError(
        ErrorCodes.CONFLICT,
        "ไม่สามารถเปลี่ยนสกุลเงินของกระเป๋าเงินที่มีประวัติธุรกรรมแล้วได้",
        409
      );
    }
  }

  const updated = await withTransaction(async (tx) => {
    if (input.isDefault === true) {
      await tx.wallet.updateMany({
        where: { userId, isDefault: true, id: { not: walletId } },
        data: { isDefault: false },
      });
    }

    const data: Prisma.WalletUpdateInput = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.type !== undefined) data.type = input.type;
    if (input.currency !== undefined) data.currency = input.currency;
    if (input.openingBalance !== undefined) {
      data.openingBalance = new Prisma.Decimal(input.openingBalance);
    }
    if (input.color !== undefined) data.color = input.color;
    if (input.icon !== undefined) data.icon = input.icon;
    if (input.isDefault !== undefined) data.isDefault = input.isDefault;
    if (input.isActive !== undefined) {
      data.isActive = input.isActive;
      data.archivedAt = input.isActive ? null : new Date();
      if (!input.isActive) {
        data.isDefault = false;
      }
    }

    const wallet = await tx.wallet.update({
      where: { id: walletId },
      data,
      select: WALLET_SELECT,
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "WALLET_UPDATED",
        entityType: "WALLET",
        entityId: wallet.id,
        metadata: {
          updatedFields: Object.keys(data),
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });

    return wallet;
  });

  const balanceMap = await computeBalancesForWallets(userId, [updated]);
  const breakdown =
    balanceMap.get(updated.id) ??
    calculateWalletBalance({ openingBalance: updated.openingBalance });

  return toWalletDto(updated, breakdown);
}

/**
 * Archive (soft-deactivate) a wallet so historical transactions and transfers
 * remain intact per financial data retention rules.
 */
export async function archiveWallet(
  userId: string,
  walletId: string,
  auditContext?: RequestAuditContext
): Promise<{ id: string; archived: true }> {
  const existing = await getOwnedWalletRow(userId, walletId);

  if (!existing.isActive) {
    return { id: existing.id, archived: true };
  }

  await withTransaction(async (tx) => {
    await tx.wallet.update({
      where: { id: walletId },
      data: {
        isActive: false,
        isDefault: false,
        archivedAt: new Date(),
      },
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "WALLET_ARCHIVED",
        entityType: "WALLET",
        entityId: walletId,
        metadata: { name: existing.name },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });
  });

  return { id: walletId, archived: true };
}

export async function getWalletBalance(
  userId: string,
  walletId: string
): Promise<WalletBalanceDto> {
  const wallet = await getOwnedWalletRow(userId, walletId);
  const balanceMap = await computeBalancesForWallets(userId, [wallet]);
  const breakdown =
    balanceMap.get(wallet.id) ??
    calculateWalletBalance({ openingBalance: wallet.openingBalance });

  return {
    walletId: wallet.id,
    currency: wallet.currency,
    ...breakdown,
    calculatedAt: new Date().toISOString(),
  };
}

export async function listWalletTransactions(
  userId: string,
  walletId: string,
  query: ListWalletTransactionsQuery
): Promise<{ items: WalletTransactionItemDto[]; meta: PaginationMeta }> {
  await getOwnedWalletRow(userId, walletId);

  const where: Prisma.TransactionWhereInput = {
    userId,
    walletId,
    deletedAt: null,
    ...(query.type ? { type: query.type } : {}),
    ...(query.from || query.to
      ? {
          transactionDate: {
            ...(query.from ? { gte: new Date(query.from) } : {}),
            ...(query.to ? { lte: new Date(query.to) } : {}),
          },
        }
      : {}),
  };

  const skip = (query.page - 1) * query.limit;

  const [rows, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      select: {
        id: true,
        walletId: true,
        categoryId: true,
        type: true,
        amount: true,
        description: true,
        note: true,
        transactionDate: true,
        createdAt: true,
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true,
          },
        },
      },
      orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
      skip,
      take: query.limit,
    }),
    prisma.transaction.count({ where }),
  ]);

  const items: WalletTransactionItemDto[] = rows.map((row) => ({
    id: row.id,
    walletId: row.walletId,
    categoryId: row.categoryId,
    category: row.category,
    type: row.type,
    amount: formatMoneyString(row.amount),
    description: row.description,
    note: row.note,
    transactionDate: row.transactionDate.toISOString(),
    createdAt: row.createdAt.toISOString(),
  }));

  return {
    items,
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}
