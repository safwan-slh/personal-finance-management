import { apiCreated, apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody, parseSearchParams } from "@/lib/validations/common";
import {
  createWalletSchema,
  listWalletsQuerySchema,
} from "@/lib/validations/wallet";
import { requireSession } from "@/server/auth/session";
import { createWallet, listWallets } from "@/server/services/wallet.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, listWalletsQuerySchema);
    const wallets = await listWallets(user.id, query);
    return apiSuccess(wallets);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/wallets" });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await parseJsonBody(request, createWalletSchema);
    const wallet = await createWallet(user.id, body, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });
    return apiCreated(wallet);
  } catch (error) {
    return handleApiError(error, { operation: "POST /api/v1/wallets" });
  }
}
