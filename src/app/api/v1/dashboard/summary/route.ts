import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseSearchParams } from "@/lib/validations/common";
import { dashboardSummaryQuerySchema } from "@/lib/validations/dashboard";
import { requireSession } from "@/server/auth/session";
import { getDashboardSummary } from "@/server/services/dashboard.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, dashboardSummaryQuerySchema);
    const data = await getDashboardSummary(user.id, query);
    return apiSuccess(data);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/dashboard/summary",
    });
  }
}
