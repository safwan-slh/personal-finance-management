import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseSearchParams, uuidSchema } from "@/lib/validations/common";
import { listWalletTransactionsQuerySchema } from "@/lib/validations/wallet";
import { requireSession } from "@/server/auth/session";
import { listWalletTransactions } from "@/server/services/wallet.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const walletId = uuidSchema.parse(id);
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(
      searchParams,
      listWalletTransactionsQuerySchema
    );
    const { items, meta } = await listWalletTransactions(
      user.id,
      walletId,
      query
    );
    return apiSuccess(items, meta);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/wallets/[id]/transactions",
    });
  }
}
