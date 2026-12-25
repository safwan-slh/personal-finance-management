import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, uuidSchema } from "@/lib/validations/common";
import { updateWalletSchema } from "@/lib/validations/wallet";
import { requireSession } from "@/server/auth/session";
import {
  archiveWallet,
  getWalletById,
  updateWallet,
} from "@/server/services/wallet.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const walletId = uuidSchema.parse(id);
    const wallet = await getWalletById(user.id, walletId);
    return apiSuccess(wallet);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/wallets/[id]" });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const walletId = uuidSchema.parse(id);
    const body = await parseJsonBody(request, updateWalletSchema);
    const wallet = await updateWallet(user.id, walletId, body, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiSuccess(wallet);
  } catch (error) {
    return handleApiError(error, { operation: "PATCH /api/v1/wallets/[id]" });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const walletId = uuidSchema.parse(id);
    const result = await archiveWallet(user.id, walletId, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error, { operation: "DELETE /api/v1/wallets/[id]" });
  }
}
