import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { uuidSchema } from "@/lib/validations/common";
import { requireSession } from "@/server/auth/session";
import { getWalletBalance } from "@/server/services/wallet.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const walletId = uuidSchema.parse(id);
    const balance = await getWalletBalance(user.id, walletId);
    return apiSuccess(balance);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/wallets/[id]/balance",
    });
  }
}
