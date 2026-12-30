import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseSearchParams } from "@/lib/validations/common";
import { analyticsCashFlowQuerySchema } from "@/lib/validations/analytics";
import { requireSession } from "@/server/auth/session";
import { getAnalyticsCashFlow } from "@/server/services/analytics.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, analyticsCashFlowQuerySchema);
    const data = await getAnalyticsCashFlow(user.id, query);
    return apiSuccess(data);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/analytics/cash-flow",
    });
  }
}
