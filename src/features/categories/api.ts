import type { CategoryType } from "@prisma/client";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/lib/validations/category";
import type { CategoryDto } from "@/server/services/category.service";

interface ApiResponseEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  const json = (await response.json()) as ApiResponseEnvelope<T>;
  if (!response.ok || !json.success || json.data === undefined) {
    throw new Error(json.error?.message || "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
  }
  return json.data;
}

export async function fetchCategories(params?: {
  type?: CategoryType;
  includeInactive?: boolean;
  search?: string;
}): Promise<CategoryDto[]> {
  const searchParams = new URLSearchParams();
  if (params?.type) searchParams.set("type", params.type);
  if (params?.includeInactive) searchParams.set("includeInactive", "true");
  if (params?.search) searchParams.set("search", params.search);

  const query = searchParams.toString();
  const res = await fetch(`/api/v1/categories${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  return parseApiResponse<CategoryDto[]>(res);
}

export async function createCategoryApi(
  payload: CreateCategoryInput
): Promise<CategoryDto> {
  const res = await fetch("/api/v1/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<CategoryDto>(res);
}

export async function updateCategoryApi(
  id: string,
  payload: UpdateCategoryInput
): Promise<CategoryDto> {
  const res = await fetch(`/api/v1/categories/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<CategoryDto>(res);
}

export async function deleteCategoryApi(
  id: string
): Promise<{ id: string; deleted: true; mode: "deleted" | "deactivated" }> {
  const res = await fetch(`/api/v1/categories/${id}`, {
    method: "DELETE",
  });
  return parseApiResponse<{
    id: string;
    deleted: true;
    mode: "deleted" | "deactivated";
  }>(res);
}
