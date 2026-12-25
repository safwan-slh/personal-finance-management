import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, uuidSchema } from "@/lib/validations/common";
import { updateTransactionSchema } from "@/lib/validations/transaction";
import { requireSession } from "@/server/auth/session";
import {
  deleteTransaction,
  getTransactionById,
  updateTransaction,
} from "@/server/services/transaction.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const transactionId = uuidSchema.parse(id);
    const transaction = await getTransactionById(user.id, transactionId);
    return apiSuccess(transaction);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/transactions/[id]",
    });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const transactionId = uuidSchema.parse(id);
    const body = await parseJsonBody(request, updateTransactionSchema);
    const transaction = await updateTransaction(user.id, transactionId, body, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiSuccess(transaction);
  } catch (error) {
    return handleApiError(error, {
      operation: "PATCH /api/v1/transactions/[id]",
    });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const transactionId = uuidSchema.parse(id);
    const result = await deleteTransaction(user.id, transactionId, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error, {
      operation: "DELETE /api/v1/transactions/[id]",
    });
  }
}
