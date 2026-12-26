import { apiCreated, apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, parseSearchParams } from "@/lib/validations/common";
import {
  createTransactionSchema,
  idempotencyKeySchema,
  listTransactionsQuerySchema,
} from "@/lib/validations/transaction";
import { requireSession } from "@/server/auth/session";
import {
  createTransaction,
  listTransactions,
} from "@/server/services/transaction.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, listTransactionsQuerySchema);
    const { items, meta } = await listTransactions(user.id, query);
    return apiSuccess(items, meta);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/transactions" });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await parseJsonBody(request, createTransactionSchema);

    const rawIdempotencyKey = request.headers.get("idempotency-key");
    const idempotencyKey =
      rawIdempotencyKey !== null
        ? idempotencyKeySchema.parse(rawIdempotencyKey)
        : undefined;

    const { transaction, idempotentReplay } = await createTransaction(
      user.id,
      body,
      {
        idempotencyKey,
        auditContext: {
          ipAddress: request.headers.get("x-forwarded-for"),
          userAgent: request.headers.get("user-agent"),
        },
      }
    );

    if (idempotentReplay) {
      return apiSuccess(transaction);
    }

    return apiCreated(transaction);
  } catch (error) {
    return handleApiError(error, { operation: "POST /api/v1/transactions" });
  }
}
