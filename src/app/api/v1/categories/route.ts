import { apiCreated, apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, parseSearchParams } from "@/lib/validations/common";
import {
  createCategorySchema,
  listCategoriesQuerySchema,
} from "@/lib/validations/category";
import { requireSession } from "@/server/auth/session";
import {
  createCategory,
  listCategories,
} from "@/server/services/category.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, listCategoriesQuerySchema);
    const categories = await listCategories(user.id, query);
    return apiSuccess(categories);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/categories" });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await parseJsonBody(request, createCategorySchema);
    const category = await createCategory(user.id, body);
    return apiCreated(category);
  } catch (error) {
    return handleApiError(error, { operation: "POST /api/v1/categories" });
  }
}
