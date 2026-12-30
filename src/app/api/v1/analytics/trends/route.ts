import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseSearchParams } from "@/lib/validations/common";
import { analyticsTrendsQuerySchema } from "@/lib/validations/analytics";
import { requireSession } from "@/server/auth/session";
import { getAnalyticsTrends } from "@/server/services/analytics.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, analyticsTrendsQuerySchema);
    const data = await getAnalyticsTrends(user.id, query);
    return apiSuccess(data);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/analytics/trends",
    });
  }
}
