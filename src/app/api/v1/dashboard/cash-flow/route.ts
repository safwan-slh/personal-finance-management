import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseSearchParams } from "@/lib/validations/common";
import { dashboardCashFlowQuerySchema } from "@/lib/validations/dashboard";
import { requireSession } from "@/server/auth/session";
import { getDashboardCashFlow } from "@/server/services/dashboard.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, dashboardCashFlowQuerySchema);
    const data = await getDashboardCashFlow(user.id, query);
    return apiSuccess(data);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/dashboard/cash-flow",
    });
  }
}
