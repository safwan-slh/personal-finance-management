import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseSearchParams } from "@/lib/validations/common";
import { analyticsCategoryBreakdownQuerySchema } from "@/lib/validations/analytics";
import { requireSession } from "@/server/auth/session";
import { getExpensesByCategory } from "@/server/services/analytics.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(
      searchParams,
      analyticsCategoryBreakdownQuerySchema
    );
    const data = await getExpensesByCategory(user.id, query);
    return apiSuccess(data);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/analytics/expenses-by-category",
    });
  }
}
