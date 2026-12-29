import { apiCreated, apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, uuidSchema } from "@/lib/validations/common";
import { createSavingsContributionSchema } from "@/lib/validations/savings";
import { requireSession } from "@/server/auth/session";
import {
  createSavingsContribution,
  listSavingsContributions,
} from "@/server/services/savings.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const goalId = uuidSchema.parse(id);
    const items = await listSavingsContributions(user.id, goalId);
    return apiSuccess(items);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/savings-goals/[id]/contributions",
    });
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const goalId = uuidSchema.parse(id);
    const body = await parseJsonBody(request, createSavingsContributionSchema);
    const result = await createSavingsContribution(user.id, goalId, body, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiCreated(result);
  } catch (error) {
    return handleApiError(error, {
      operation: "POST /api/v1/savings-goals/[id]/contributions",
    });
  }
}
