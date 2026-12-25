import type { CategoryType, Prisma } from "@prisma/client";
import { AppError, ErrorCodes } from "@/lib/api-error";
import { prisma } from "@/lib/prisma";
import type {
  CreateCategoryInput,
  ListCategoriesQuery,
  UpdateCategoryInput,
} from "@/lib/validations/category";
import { assertOwnership } from "@/server/middleware/auth-guard";

export interface CategoryDto {
  id: string;
  name: string;
  type: CategoryType;
  icon: string | null;
  color: string | null;
  isSystem: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const CATEGORY_SELECT = {
  id: true,
  userId: true,
  name: true,
  type: true,
  icon: true,
  color: true,
  isSystem: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CategorySelect;

type CategoryRow = Prisma.CategoryGetPayload<{ select: typeof CATEGORY_SELECT }>;

function toCategoryDto(row: CategoryRow): CategoryDto {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    icon: row.icon,
    color: row.color,
    isSystem: row.isSystem,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listCategories(
  userId: string,
  query: ListCategoriesQuery
): Promise<CategoryDto[]> {
  const userCategoryFilter: Prisma.CategoryWhereInput = {
    userId,
    ...(query.includeInactive ? {} : { isActive: true }),
  };

  const where: Prisma.CategoryWhereInput = {
    OR: [{ isSystem: true, userId: null, isActive: true }, userCategoryFilter],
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

  const categories = await prisma.category.findMany({
    where,
    select: CATEGORY_SELECT,
    orderBy: [{ isSystem: "desc" }, { type: "asc" }, { name: "asc" }],
  });

  return categories.map(toCategoryDto);
}

export async function getCategoryById(
  userId: string,
  categoryId: string
): Promise<CategoryDto> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: CATEGORY_SELECT,
  });

  if (!category) {
    throw new AppError(ErrorCodes.NOT_FOUND, "ไม่พบหมวดหมู่ที่ต้องการ", 404);
  }

  if (!category.isSystem) {
    assertOwnership(category.userId, userId, "ไม่พบหมวดหมู่ที่ต้องการ");
  }

  return toCategoryDto(category);
}

export async function createCategory(
  userId: string,
  input: CreateCategoryInput
): Promise<CategoryDto> {
  const duplicate = await prisma.category.findFirst({
    where: {
      name: { equals: input.name, mode: "insensitive" },
      type: input.type,
      isActive: true,
      OR: [{ userId }, { isSystem: true, userId: null }],
    },
    select: { id: true },
  });

  if (duplicate) {
    throw new AppError(
      ErrorCodes.CONFLICT,
      "มีหมวดหมู่ชื่อนี้อยู่ในประเภทเดียวกันแล้ว",
      409
    );
  }

  const created = await prisma.category.create({
    data: {
      userId,
      name: input.name,
      type: input.type,
      icon: input.icon ?? "tag",
      color: input.color ?? (input.type === "INCOME" ? "#16A34A" : "#DC2626"),
      isSystem: false,
      isActive: true,
    },
    select: CATEGORY_SELECT,
  });

  return toCategoryDto(created);
}

export async function updateCategory(
  userId: string,
  categoryId: string,
  input: UpdateCategoryInput
): Promise<CategoryDto> {
  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
    select: CATEGORY_SELECT,
  });

  if (!existing) {
    throw new AppError(ErrorCodes.NOT_FOUND, "ไม่พบหมวดหมู่ที่ต้องการ", 404);
  }

  if (existing.isSystem || existing.userId === null) {
    throw new AppError(
      ErrorCodes.FORBIDDEN,
      "ไม่สามารถแก้ไขหมวดหมู่เริ่มต้นของระบบได้",
      403
    );
  }

  assertOwnership(existing.userId, userId, "ไม่พบหมวดหมู่ที่ต้องการ");

  if (input.type !== undefined && input.type !== existing.type) {
    const usedInTransactions = await prisma.transaction.count({
      where: { userId, categoryId, deletedAt: null },
    });

    if (usedInTransactions > 0) {
      throw new AppError(
        ErrorCodes.CONFLICT,
        "ไม่สามารถเปลี่ยนประเภทของหมวดหมู่ที่มีรายการธุรกรรมใช้งานอยู่ได้",
        409
      );
    }
  }

  const targetName = input.name ?? existing.name;
  const targetType = input.type ?? existing.type;

  if (input.name !== undefined || input.type !== undefined) {
    const duplicate = await prisma.category.findFirst({
      where: {
        id: { not: categoryId },
        name: { equals: targetName, mode: "insensitive" },
        type: targetType,
        isActive: true,
        OR: [{ userId }, { isSystem: true, userId: null }],
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new AppError(
        ErrorCodes.CONFLICT,
        "มีหมวดหมู่ชื่อนี้อยู่ในประเภทเดียวกันแล้ว",
        409
      );
    }
  }

  const data: Prisma.CategoryUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.type !== undefined) data.type = input.type;
  if (input.icon !== undefined) data.icon = input.icon;
  if (input.color !== undefined) data.color = input.color;
  if (input.isActive !== undefined) data.isActive = input.isActive;

  const updated = await prisma.category.update({
    where: { id: categoryId },
    data,
    select: CATEGORY_SELECT,
  });

  return toCategoryDto(updated);
}

/**
 * Delete a user-owned category safely:
 * - System categories are read-only (403 FORBIDDEN).
 * - If referenced by any financial records, soft-deactivate (isActive = false)
 *   so historical transactions/budgets/bills remain intact.
 * - Otherwise hard-delete the unused custom category.
 */
export async function deleteCategory(
  userId: string,
  categoryId: string
): Promise<{ id: string; deleted: true; mode: "deleted" | "deactivated" }> {
  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
    select: CATEGORY_SELECT,
  });

  if (!existing) {
    throw new AppError(ErrorCodes.NOT_FOUND, "ไม่พบหมวดหมู่ที่ต้องการ", 404);
  }

  if (existing.isSystem || existing.userId === null) {
    throw new AppError(
      ErrorCodes.FORBIDDEN,
      "ไม่สามารถลบหมวดหมู่เริ่มต้นของระบบได้",
      403
    );
  }

  assertOwnership(existing.userId, userId, "ไม่พบหมวดหมู่ที่ต้องการ");

  const [txCount, budgetCount, recurringCount, billCount] = await Promise.all([
    prisma.transaction.count({ where: { categoryId } }),
    prisma.budgetCategory.count({ where: { categoryId } }),
    prisma.recurringTransaction.count({ where: { categoryId } }),
    prisma.bill.count({ where: { categoryId } }),
  ]);

  if (txCount > 0 || budgetCount > 0 || recurringCount > 0 || billCount > 0) {
    await prisma.category.update({
      where: { id: categoryId },
      data: { isActive: false },
    });
    return { id: categoryId, deleted: true, mode: "deactivated" };
  }

  await prisma.category.delete({
    where: { id: categoryId },
  });

  return { id: categoryId, deleted: true, mode: "deleted" };
}
