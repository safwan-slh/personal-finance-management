import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { uuidSchema } from "@/lib/validations/common";
import { requireSession } from "@/server/auth/session";
import {
  deleteTransfer,
  getTransferById,
} from "@/server/services/transfer.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const transferId = uuidSchema.parse(id);
    const transfer = await getTransferById(user.id, transferId);
    return apiSuccess(transfer);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/transfers/[id]" });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const transferId = uuidSchema.parse(id);
    const result = await deleteTransfer(user.id, transferId, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error, {
      operation: "DELETE /api/v1/transfers/[id]",
    });
  }
}
