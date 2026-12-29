import { apiCreated, apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, parseSearchParams } from "@/lib/validations/common";
import {
  createSavingsGoalSchema,
  listSavingsGoalsQuerySchema,
} from "@/lib/validations/savings";
import { requireSession } from "@/server/auth/session";
import {
  createSavingsGoal,
  listSavingsGoals,
} from "@/server/services/savings.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, listSavingsGoalsQuerySchema);
    const items = await listSavingsGoals(user.id, query);
    return apiSuccess(items);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/savings-goals" });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await parseJsonBody(request, createSavingsGoalSchema);
    const goal = await createSavingsGoal(user.id, body, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiCreated(goal);
  } catch (error) {
    return handleApiError(error, { operation: "POST /api/v1/savings-goals" });
  }
}
