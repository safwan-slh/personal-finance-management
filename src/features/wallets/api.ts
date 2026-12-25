import type { PaginationMeta } from "@/lib/api-response";
import type {
  CreateWalletInput,
  UpdateWalletInput,
} from "@/lib/validations/wallet";
import type {
  WalletBalanceDto,
  WalletDetailDto,
  WalletDto,
  WalletTransactionItemDto,
} from "@/server/services/wallet.service";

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
    throw new Error(json.error?.message || "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
  }
  return {
    data: json.data,
    meta: (json.meta ?? null) as M,
  };
}

export async function fetchWallets(params?: {
  includeInactive?: boolean;
  type?: string;
  search?: string;
}): Promise<WalletDto[]> {
  const searchParams = new URLSearchParams();
  if (params?.includeInactive) searchParams.set("includeInactive", "true");
  if (params?.type) searchParams.set("type", params.type);
  if (params?.search) searchParams.set("search", params.search);

  const query = searchParams.toString();
  const res = await fetch(`/api/v1/wallets${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  const { data } = await parseApiResponse<WalletDto[]>(res);
  return data;
}

export async function fetchWalletDetail(id: string): Promise<WalletDetailDto> {
  const res = await fetch(`/api/v1/wallets/${id}`, { cache: "no-store" });
  const { data } = await parseApiResponse<WalletDetailDto>(res);
  return data;
}

export async function fetchWalletBalance(id: string): Promise<WalletBalanceDto> {
  const res = await fetch(`/api/v1/wallets/${id}/balance`, {
    cache: "no-store",
  });
  const { data } = await parseApiResponse<WalletBalanceDto>(res);
  return data;
}

export async function fetchWalletTransactions(
  id: string,
  params?: {
    page?: number;
    limit?: number;
    type?: "INCOME" | "EXPENSE";
  }
): Promise<{ items: WalletTransactionItemDto[]; meta: PaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.type) searchParams.set("type", params.type);

  const query = searchParams.toString();
  const res = await fetch(
    `/api/v1/wallets/${id}/transactions${query ? `?${query}` : ""}`,
    { cache: "no-store" }
  );
  const { data, meta } = await parseApiResponse<
    WalletTransactionItemDto[],
    PaginationMeta
  >(res);
  return { items: data, meta };
}

export async function createWalletApi(
  payload: CreateWalletInput
): Promise<WalletDto> {
  const res = await fetch("/api/v1/wallets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const { data } = await parseApiResponse<WalletDto>(res);
  return data;
}

export async function updateWalletApi(
  id: string,
  payload: UpdateWalletInput
): Promise<WalletDto> {
  const res = await fetch(`/api/v1/wallets/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const { data } = await parseApiResponse<WalletDto>(res);
  return data;
}

export async function archiveWalletApi(
  id: string
): Promise<{ id: string; archived: true }> {
  const res = await fetch(`/api/v1/wallets/${id}`, {
    method: "DELETE",
  });
  const { data } = await parseApiResponse<{ id: string; archived: true }>(res);
  return data;
}
