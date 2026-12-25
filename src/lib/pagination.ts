import type { PaginationMeta } from "@/lib/api-response";

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export function parsePaginationParams(
  pageInput?: string | number | null,
  limitInput?: string | number | null
): PaginationParams {
  const rawPage =
    typeof pageInput === "number"
      ? pageInput
      : pageInput
        ? Number.parseInt(pageInput, 10)
        : DEFAULT_PAGE;

  const rawLimit =
    typeof limitInput === "number"
      ? limitInput
      : limitInput
        ? Number.parseInt(limitInput, 10)
        : DEFAULT_LIMIT;

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : DEFAULT_PAGE;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, MAX_LIMIT)
      : DEFAULT_LIMIT;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const safeTotal = Math.max(0, total);
  const totalPages = safeTotal === 0 ? 0 : Math.ceil(safeTotal / limit);

  return {
    page,
    limit,
    total: safeTotal,
    totalPages,
  };
}
