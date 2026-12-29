import {
  Prisma,
  type SavingsGoalStatus,
  type SavingsMovementType,
} from "@prisma/client";
import { AppError, ErrorCodes } from "@/lib/api-error";
import {
  calculatePercentage,
  formatMoneyString,
  toDecimal,
  ZERO,
} from "@/lib/decimal";
import { prisma } from "@/lib/prisma";
import type {
  CreateSavingsContributionInput,
  CreateSavingsGoalInput,
  ListSavingsGoalsQuery,
  UpdateSavingsGoalInput,
} from "@/lib/validations/savings";
import { withTransaction } from "@/server/db/transaction";
import { assertOwnership } from "@/server/middleware/auth-guard";
import {
  extractSafeIpAddress,
  type RequestAuditContext,
} from "@/server/services/user.service";

export interface SavingsGoalDto {
  id: string;
  name: string;
  targetAmount: string;
  currentAmount: string;
  remainingAmount: string;
  percentage: string;
  currency: string;
  targetDate: string | null;
  status: SavingsGoalStatus;
  description: string | null;
  contributionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SavingsContributionDto {
  id: string;
  savingsGoalId: string;
  walletId: string;
  wallet: {
    id: string;
    name: string;
    currency: string;
    icon: string | null;
  };
  type: SavingsMovementType;
  amount: string;
  note: string | null;
  movementDate: string;
  createdAt: string;
}

export interface SavingsGoalDetailDto extends SavingsGoalDto {
  contributions: SavingsContributionDto[];
}

const SAVINGS_GOAL_SELECT = {
  id: true,
  userId: true,
  name: true,
  targetAmount: true,
  currency: true,
  targetDate: true,
  status: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      contributions: true,
    },
  },
} satisfies Prisma.SavingsGoalSelect;

type SavingsGoalRow = Prisma.SavingsGoalGetPayload<{
  select: typeof SAVINGS_GOAL_SELECT;
}>;

const CONTRIBUTION_SELECT = {
  id: true,
  savingsGoalId: true,
  walletId: true,
  type: true,
  amount: true,
  note: true,
  movementDate: true,
  createdAt: true,
  wallet: {
    select: {
      id: true,
      name: true,
      currency: true,
      icon: true,
    },
  },
} satisfies Prisma.SavingsContributionSelect;

type ContributionRow = Prisma.SavingsContributionGetPayload<{
  select: typeof CONTRIBUTION_SELECT;
}>;

export function calculateSavingsProgress(
  totalContributed: string | Prisma.Decimal,
  totalWithdrawn: string | Prisma.Decimal,
  targetAmount: string | Prisma.Decimal
): {
  currentAmount: string;
  remainingAmount: string;
  percentage: string;
  isCompleted: boolean;
} {
  const contributed = toDecimal(totalContributed);
  const withdrawn = toDecimal(totalWithdrawn);
  const target = toDecimal(targetAmount);

  const rawCurrent = contributed.minus(withdrawn);
  const current = rawCurrent.lt(0) ? ZERO : rawCurrent;
  const rawRemaining = target.minus(current);
  const remaining = rawRemaining.lt(0) ? ZERO : rawRemaining;

  return {
    currentAmount: formatMoneyString(current),
    remainingAmount: formatMoneyString(remaining),
    percentage: calculatePercentage(current, target, 2),
    isCompleted: current.gte(target),
  };
}

function toContributionDto(row: ContributionRow): SavingsContributionDto {
  return {
    id: row.id,
    savingsGoalId: row.savingsGoalId,
    walletId: row.walletId,
    wallet: row.wallet,
    type: row.type,
    amount: formatMoneyString(row.amount),
    note: row.note,
    movementDate: row.movementDate.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

function toSavingsGoalDto(
  row: SavingsGoalRow,
  contributed: typeof ZERO,
  withdrawn: typeof ZERO
): SavingsGoalDto {
  const targetDec = toDecimal(row.targetAmount);
  const progress = calculateSavingsProgress(
    formatMoneyString(contributed),
    formatMoneyString(withdrawn),
    formatMoneyString(targetDec)
  );

  return {
    id: row.id,
    name: row.name,
    targetAmount: formatMoneyString(targetDec),
    currentAmount: progress.currentAmount,
    remainingAmount: progress.remainingAmount,
    percentage: progress.percentage,
    currency: row.currency,
    targetDate: row.targetDate ? row.targetDate.toISOString().slice(0, 10) : null,
    status: row.status,
    description: row.description,
    contributionCount: row._count.contributions,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function computeGoalTotalsBatch(
  goalIds: string[],
  client: Pick<typeof prisma, "savingsContribution"> = prisma
): Promise<Map<string, { contributed: typeof ZERO; withdrawn: typeof ZERO }>> {
  const map = new Map<
    string,
    { contributed: typeof ZERO; withdrawn: typeof ZERO }
  >();
  if (goalIds.length === 0) {
    return map;
  }

  const groups = await client.savingsContribution.groupBy({
    by: ["savingsGoalId", "type"],
    where: {
      savingsGoalId: { in: goalIds },
    },
    _sum: { amount: true },
  });

  for (const row of groups) {
    const entry = map.get(row.savingsGoalId) ?? {
      contributed: ZERO,
      withdrawn: ZERO,
    };
    const sum = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    if (row.type === "CONTRIBUTION") {
      entry.contributed = entry.contributed.plus(sum);
    } else if (row.type === "WITHDRAWAL") {
      entry.withdrawn = entry.withdrawn.plus(sum);
    }
    map.set(row.savingsGoalId, entry);
  }

  return map;
}

async function getOwnedGoalRow(
  userId: string,
  goalId: string
): Promise<SavingsGoalRow> {
  const goal = await prisma.savingsGoal.findUnique({
    where: { id: goalId },
    select: SAVINGS_GOAL_SELECT,
  });

  assertOwnership(goal?.userId, userId, "ไม่พบเป้าหมายการออมที่ต้องการ");
  return goal!;
}

export async function listSavingsGoals(
  userId: string,
  query: ListSavingsGoalsQuery
): Promise<SavingsGoalDto[]> {
  const where: Prisma.SavingsGoalWhereInput = {
    userId,
    ...(query.status
      ? { status: query.status }
      : query.includeCancelled
        ? {}
        : { status: { not: "CANCELLED" } }),
    ...(query.search
      ? {
          name: {
            contains: query.search,
            mode: "insensitive",
          },
        }
      : {}),
  };

  const goals = await prisma.savingsGoal.findMany({
    where,
    select: SAVINGS_GOAL_SELECT,
    orderBy: [{ status: "asc" }, { targetDate: "asc" }, { createdAt: "desc" }],
  });

  const totalsMap = await computeGoalTotalsBatch(goals.map((g) => g.id));

  return goals.map((goal) => {
    const totals = totalsMap.get(goal.id) ?? {
      contributed: ZERO,
      withdrawn: ZERO,
    };
    return toSavingsGoalDto(goal, totals.contributed, totals.withdrawn);
  });
}

export async function getSavingsGoalById(
  userId: string,
  goalId: string
): Promise<SavingsGoalDetailDto> {
  const goal = await getOwnedGoalRow(userId, goalId);

  const [totalsMap, contributions] = await Promise.all([
    computeGoalTotalsBatch([goal.id]),
    prisma.savingsContribution.findMany({
      where: { savingsGoalId: goal.id },
      select: CONTRIBUTION_SELECT,
      orderBy: [{ movementDate: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const totals = totalsMap.get(goal.id) ?? {
    contributed: ZERO,
    withdrawn: ZERO,
  };

  return {
    ...toSavingsGoalDto(goal, totals.contributed, totals.withdrawn),
    contributions: contributions.map(toContributionDto),
  };
}

export async function createSavingsGoal(
  userId: string,
  input: CreateSavingsGoalInput,
  auditContext?: RequestAuditContext
): Promise<SavingsGoalDto> {
  const created = await withTransaction(async (tx) => {
    const goal = await tx.savingsGoal.create({
      data: {
        userId,
        name: input.name,
        targetAmount: new Prisma.Decimal(input.targetAmount),
        currency: input.currency,
        targetDate: input.targetDate
          ? new Date(`${input.targetDate}T00:00:00.000Z`)
          : null,
        description: input.description ?? null,
        status: "ACTIVE",
      },
      select: SAVINGS_GOAL_SELECT,
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "SAVINGS_GOAL_CREATED",
        entityType: "SAVINGS_GOAL",
        entityId: goal.id,
        metadata: {
          name: goal.name,
          currency: goal.currency,
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });

    return goal;
  });

  return toSavingsGoalDto(created, ZERO, ZERO);
}

export async function updateSavingsGoal(
  userId: string,
  goalId: string,
  input: UpdateSavingsGoalInput,
  auditContext?: RequestAuditContext
): Promise<SavingsGoalDto> {
  await getOwnedGoalRow(userId, goalId);

  const updated = await withTransaction(async (tx) => {
    const data: Prisma.SavingsGoalUpdateInput = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.targetAmount !== undefined) {
      data.targetAmount = new Prisma.Decimal(input.targetAmount);
    }
    if (input.targetDate !== undefined) {
      data.targetDate = input.targetDate
        ? new Date(`${input.targetDate}T00:00:00.000Z`)
        : null;
    }
    if (input.description !== undefined) data.description = input.description;
    if (input.status !== undefined) data.status = input.status;

    const goal = await tx.savingsGoal.update({
      where: { id: goalId },
      data,
      select: SAVINGS_GOAL_SELECT,
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "SAVINGS_GOAL_UPDATED",
        entityType: "SAVINGS_GOAL",
        entityId: goal.id,
        metadata: {
          updatedFields: Object.keys(input),
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });

    return goal;
  });

  const totalsMap = await computeGoalTotalsBatch([updated.id]);
  const totals = totalsMap.get(updated.id) ?? {
    contributed: ZERO,
    withdrawn: ZERO,
  };

  return toSavingsGoalDto(updated, totals.contributed, totals.withdrawn);
}

export async function deleteSavingsGoal(
  userId: string,
  goalId: string,
  auditContext?: RequestAuditContext
): Promise<{ id: string; deleted: boolean; cancelled: boolean }> {
  const existing = await getOwnedGoalRow(userId, goalId);

  if (existing._count.contributions > 0) {
    await withTransaction(async (tx) => {
      await tx.savingsGoal.update({
        where: { id: goalId },
        data: { status: "CANCELLED" },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: "SAVINGS_GOAL_CANCELLED",
          entityType: "SAVINGS_GOAL",
          entityId: goalId,
          metadata: {
            name: existing.name,
            reason: "HAS_CONTRIBUTIONS",
          },
          ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
          userAgent: auditContext?.userAgent ?? null,
        },
      });
    });

    return { id: goalId, deleted: false, cancelled: true };
  }

  await withTransaction(async (tx) => {
    await tx.savingsGoal.delete({
      where: { id: goalId },
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "SAVINGS_GOAL_DELETED",
        entityType: "SAVINGS_GOAL",
        entityId: goalId,
        metadata: { name: existing.name },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });
  });

  return { id: goalId, deleted: true, cancelled: false };
}

export async function listSavingsContributions(
  userId: string,
  goalId: string
): Promise<SavingsContributionDto[]> {
  await getOwnedGoalRow(userId, goalId);

  const rows = await prisma.savingsContribution.findMany({
    where: { savingsGoalId: goalId },
    select: CONTRIBUTION_SELECT,
    orderBy: [{ movementDate: "desc" }, { createdAt: "desc" }],
  });

  return rows.map(toContributionDto);
}

/**
 * Record a savings contribution or withdrawal atomically.
 * Per AGENTS.md Section 7.6, savings contributions are NOT automatically
 * counted as Expense transactions.
 */
export async function createSavingsContribution(
  userId: string,
  goalId: string,
  input: CreateSavingsContributionInput,
  auditContext?: RequestAuditContext
): Promise<{
  contribution: SavingsContributionDto;
  goal: SavingsGoalDto;
}> {
  const goal = await getOwnedGoalRow(userId, goalId);

  if (goal.status === "CANCELLED") {
    throw new AppError(
      ErrorCodes.CONFLICT,
      "ไม่สามารถเพิ่มรายการในเป้าหมายการออมที่ถูกยกเลิกแล้วได้",
      409
    );
  }

  const wallet = await prisma.wallet.findUnique({
    where: { id: input.walletId },
    select: {
      id: true,
      userId: true,
      isActive: true,
      currency: true,
    },
  });

  assertOwnership(wallet?.userId, userId, "ไม่พบกระเป๋าเงินที่ต้องการ");

  if (!wallet!.isActive) {
    throw new AppError(
      ErrorCodes.VALIDATION_ERROR,
      "ไม่สามารถใช้กระเป๋าเงินที่ถูกปิดใช้งานแล้วได้",
      400
    );
  }

  if (wallet!.currency !== goal.currency) {
    throw new AppError(
      ErrorCodes.VALIDATION_ERROR,
      `สกุลเงินของกระเป๋าเงิน (${wallet!.currency}) ไม่ตรงกับเป้าหมายการออม (${goal.currency})`,
      400
    );
  }

  const amountDec = toDecimal(input.amount);

  const result = await withTransaction(async (tx) => {
    const totalsMap = await computeGoalTotalsBatch([goalId], tx);
    const currentTotals = totalsMap.get(goalId) ?? {
      contributed: ZERO,
      withdrawn: ZERO,
    };
    const currentNet = currentTotals.contributed.minus(currentTotals.withdrawn);

    if (input.type === "WITHDRAWAL" && amountDec.gt(currentNet)) {
      throw new AppError(
        ErrorCodes.VALIDATION_ERROR,
        "จำนวนเงินที่ถอนต้องไม่เกินยอดเงินออมคงเหลือ",
        400
      );
    }

    const contribution = await tx.savingsContribution.create({
      data: {
        savingsGoalId: goalId,
        walletId: input.walletId,
        type: input.type,
        amount: new Prisma.Decimal(input.amount),
        note: input.note ?? null,
        movementDate: new Date(input.movementDate),
      },
      select: CONTRIBUTION_SELECT,
    });

    const nextContributed =
      input.type === "CONTRIBUTION"
        ? currentTotals.contributed.plus(amountDec)
        : currentTotals.contributed;
    const nextWithdrawn =
      input.type === "WITHDRAWAL"
        ? currentTotals.withdrawn.plus(amountDec)
        : currentTotals.withdrawn;
    const nextNet = nextContributed.minus(nextWithdrawn);
    const targetDec = toDecimal(goal.targetAmount);

    let nextStatus = goal.status;
    if (goal.status === "ACTIVE" && nextNet.gte(targetDec)) {
      nextStatus = "COMPLETED";
    } else if (goal.status === "COMPLETED" && nextNet.lt(targetDec)) {
      nextStatus = "ACTIVE";
    }

    const updatedGoal =
      nextStatus !== goal.status
        ? await tx.savingsGoal.update({
            where: { id: goalId },
            data: { status: nextStatus },
            select: SAVINGS_GOAL_SELECT,
          })
        : await tx.savingsGoal.findUniqueOrThrow({
            where: { id: goalId },
            select: SAVINGS_GOAL_SELECT,
          });

    await tx.auditLog.create({
      data: {
        userId,
        action: "SAVINGS_CONTRIBUTION_CREATED",
        entityType: "SAVINGS_CONTRIBUTION",
        entityId: contribution.id,
        metadata: {
          savingsGoalId: goalId,
          walletId: input.walletId,
          type: input.type,
          amount: input.amount,
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });

    return {
      contribution: toContributionDto(contribution),
      goal: toSavingsGoalDto(updatedGoal, nextContributed, nextWithdrawn),
    };
  });

  return result;
}

/**
 * Reverse (delete) a savings contribution atomically and recalculate goal status.
 */
export async function deleteSavingsContribution(
  userId: string,
  goalId: string,
  contributionId: string,
  auditContext?: RequestAuditContext
): Promise<{ deletedId: string; goal: SavingsGoalDto }> {
  const goal = await getOwnedGoalRow(userId, goalId);

  const existing = await prisma.savingsContribution.findUnique({
    where: { id: contributionId },
    select: {
      id: true,
      savingsGoalId: true,
      type: true,
      amount: true,
    },
  });

  if (!existing || existing.savingsGoalId !== goalId) {
    throw new AppError(
      ErrorCodes.NOT_FOUND,
      "ไม่พบรายการเงินออมที่ต้องการยกเลิก",
      404
    );
  }

  const amountDec = toDecimal(existing.amount);

  return withTransaction(async (tx) => {
    const totalsMap = await computeGoalTotalsBatch([goalId], tx);
    const currentTotals = totalsMap.get(goalId) ?? {
      contributed: ZERO,
      withdrawn: ZERO,
    };

    const nextContributed =
      existing.type === "CONTRIBUTION"
        ? currentTotals.contributed.minus(amountDec)
        : currentTotals.contributed;
    const nextWithdrawn =
      existing.type === "WITHDRAWAL"
        ? currentTotals.withdrawn.minus(amountDec)
        : currentTotals.withdrawn;
    const nextNet = nextContributed.minus(nextWithdrawn);

    if (nextNet.lt(0)) {
      throw new AppError(
        ErrorCodes.CONFLICT,
        "ไม่สามารถยกเลิกรายการนี้ได้ เนื่องจากจะทำให้ยอดเงินออมคงเหลือติดลบ",
        409
      );
    }

    await tx.savingsContribution.delete({
      where: { id: contributionId },
    });

    const targetDec = toDecimal(goal.targetAmount);
    let nextStatus = goal.status;
    if (goal.status === "COMPLETED" && nextNet.lt(targetDec)) {
      nextStatus = "ACTIVE";
    } else if (goal.status === "ACTIVE" && nextNet.gte(targetDec)) {
      nextStatus = "COMPLETED";
    }

    const updatedGoal =
      nextStatus !== goal.status
        ? await tx.savingsGoal.update({
            where: { id: goalId },
            data: { status: nextStatus },
            select: SAVINGS_GOAL_SELECT,
          })
        : await tx.savingsGoal.findUniqueOrThrow({
            where: { id: goalId },
            select: SAVINGS_GOAL_SELECT,
          });

    await tx.auditLog.create({
      data: {
        userId,
        action: "SAVINGS_CONTRIBUTION_DELETED",
        entityType: "SAVINGS_CONTRIBUTION",
        entityId: contributionId,
        metadata: {
          savingsGoalId: goalId,
          type: existing.type,
          amount: formatMoneyString(existing.amount),
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });

    return {
      deletedId: contributionId,
      goal: toSavingsGoalDto(updatedGoal, nextContributed, nextWithdrawn),
    };
  });
}
