import type { TransactionType } from "@prisma/client";
import type { PaginationMeta } from "@/lib/api-response";
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from "@/lib/validations/transaction";
import type { TransactionDto } from "@/server/services/transaction.service";

interface ApiResponseEnvelope<T, M = PaginationMeta | null> {
  success: boolean;
  data?: T;
  meta?: M;
  error?: {
    code: string;
    message: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

async function parseApiResponse<T, M = PaginationMeta | null>(
  response: Response
): Promise<{ data: T; meta: M }> {
  const json = (await response.json()) as ApiResponseEnvelope<T, M>;
  if (!response.ok || !json.success || json.data === undefined) {
    throw new Error(
      json.error?.message || "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์"
    );
  }
  return {
    data: json.data,
    meta: (json.meta ?? null) as M,
  };
}

export interface FetchTransactionsParams {
  page?: number;
  limit?: number;
  type?: TransactionType;
  walletId?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: string;
  maxAmount?: string;
  search?: string;
  sortBy?: "transactionDate" | "amount" | "createdAt";
  sortOrder?: "asc" | "desc";
}

export async function fetchTransactions(
  params?: FetchTransactionsParams
): Promise<{ items: TransactionDto[]; meta: PaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.type) searchParams.set("type", params.type);
  if (params?.walletId) searchParams.set("walletId", params.walletId);
  if (params?.categoryId) searchParams.set("categoryId", params.categoryId);
  if (params?.startDate) searchParams.set("startDate", params.startDate);
  if (params?.endDate) searchParams.set("endDate", params.endDate);
  if (params?.minAmount) searchParams.set("minAmount", params.minAmount);
  if (params?.maxAmount) searchParams.set("maxAmount", params.maxAmount);
  if (params?.search) searchParams.set("search", params.search);
  if (params?.sortBy) searchParams.set("sortBy", params.sortBy);
  if (params?.sortOrder) searchParams.set("sortOrder", params.sortOrder);

  const query = searchParams.toString();
  const res = await fetch(`/api/v1/transactions${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  const { data, meta } = await parseApiResponse<
    TransactionDto[],
    PaginationMeta
  >(res);
  return { items: data, meta };
}

export async function createTransactionApi(
  payload: CreateTransactionInput,
  idempotencyKey?: string
): Promise<TransactionDto> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }

  const res = await fetch("/api/v1/transactions", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  const { data } = await parseApiResponse<TransactionDto>(res);
  return data;
}

export async function updateTransactionApi(
  id: string,
  payload: UpdateTransactionInput
): Promise<TransactionDto> {
  const res = await fetch(`/api/v1/transactions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const { data } = await parseApiResponse<TransactionDto>(res);
  return data;
}

export async function deleteTransactionApi(
  id: string
): Promise<{ id: string; deleted: true }> {
  const res = await fetch(`/api/v1/transactions/${id}`, {
    method: "DELETE",
  });
  const { data } = await parseApiResponse<{ id: string; deleted: true }>(res);
  return data;
}
