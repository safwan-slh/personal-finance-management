import { apiCreated, apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, parseSearchParams } from "@/lib/validations/common";
import { idempotencyKeySchema } from "@/lib/validations/transaction";
import {
  createTransferSchema,
  listTransfersQuerySchema,
} from "@/lib/validations/transfer";
import { requireSession } from "@/server/auth/session";
import {
  createTransfer,
  listTransfers,
} from "@/server/services/transfer.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, listTransfersQuerySchema);
    const { items, meta } = await listTransfers(user.id, query);
    return apiSuccess(items, meta);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/transfers" });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await parseJsonBody(request, createTransferSchema);

    const rawIdempotencyKey = request.headers.get("idempotency-key");
    const idempotencyKey =
      rawIdempotencyKey !== null
        ? idempotencyKeySchema.parse(rawIdempotencyKey)
        : undefined;

    const { transfer, idempotentReplay } = await createTransfer(user.id, body, {
      idempotencyKey,
      auditContext: {
        ipAddress: request.headers.get("x-forwarded-for"),
        userAgent: request.headers.get("user-agent"),
      },
    });

    if (idempotentReplay) {
      return apiSuccess(transfer);
    }

    return apiCreated(transfer);
  } catch (error) {
    return handleApiError(error, { operation: "POST /api/v1/transfers" });
  }
}
