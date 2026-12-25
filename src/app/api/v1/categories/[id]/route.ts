import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, uuidSchema } from "@/lib/validations/common";
import { updateCategorySchema } from "@/lib/validations/category";
import { requireSession } from "@/server/auth/session";
import {
  deleteCategory,
  getCategoryById,
  updateCategory,
} from "@/server/services/category.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const categoryId = uuidSchema.parse(id);
    const category = await getCategoryById(user.id, categoryId);
    return apiSuccess(category);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/categories/[id]" });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const categoryId = uuidSchema.parse(id);
    const body = await parseJsonBody(request, updateCategorySchema);
    const category = await updateCategory(user.id, categoryId, body);
    return apiSuccess(category);
  } catch (error) {
    return handleApiError(error, {
      operation: "PATCH /api/v1/categories/[id]",
    });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const categoryId = uuidSchema.parse(id);
    const result = await deleteCategory(user.id, categoryId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error, {
      operation: "DELETE /api/v1/categories/[id]",
    });
  }
}
