import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { uuidSchema } from "@/lib/validations/common";
import { requireSession } from "@/server/auth/session";
import { deleteSavingsContribution } from "@/server/services/savings.service";

interface RouteContext {
  params: Promise<{ id: string; contributionId: string }>;
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id, contributionId } = await context.params;
    const goalId = uuidSchema.parse(id);
    const validContributionId = uuidSchema.parse(contributionId);
    const result = await deleteSavingsContribution(
      user.id,
      goalId,
      validContributionId,
      {
        ipAddress: request.headers.get("x-forwarded-for"),
        userAgent: request.headers.get("user-agent"),
      }
    );
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error, {
      operation: "DELETE /api/v1/savings-goals/[id]/contributions/[contributionId]",
    });
  }
}
