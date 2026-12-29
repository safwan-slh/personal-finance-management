import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, uuidSchema } from "@/lib/validations/common";
import { updateSavingsGoalSchema } from "@/lib/validations/savings";
import { requireSession } from "@/server/auth/session";
import {
  deleteSavingsGoal,
  getSavingsGoalById,
  updateSavingsGoal,
} from "@/server/services/savings.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const goalId = uuidSchema.parse(id);
    const goal = await getSavingsGoalById(user.id, goalId);
    return apiSuccess(goal);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/savings-goals/[id]",
    });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const goalId = uuidSchema.parse(id);
    const body = await parseJsonBody(request, updateSavingsGoalSchema);
    const goal = await updateSavingsGoal(user.id, goalId, body, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiSuccess(goal);
  } catch (error) {
    return handleApiError(error, {
      operation: "PATCH /api/v1/savings-goals/[id]",
    });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const goalId = uuidSchema.parse(id);
    const result = await deleteSavingsGoal(user.id, goalId, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error, {
      operation: "DELETE /api/v1/savings-goals/[id]",
    });
  }
}
