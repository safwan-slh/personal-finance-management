import { auth } from "@/lib/auth";
import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody } from "@/lib/validations/common";
import {
  deleteAccountSchema,
  updateProfileSchema,
} from "@/lib/validations/user";
import { requireSession } from "@/server/auth/session";
import {
  deleteUserAccount,
  getUserProfile,
  updateUserProfile,
} from "@/server/services/user.service";

export async function GET() {
  try {
    const user = await requireSession();
    const profile = await getUserProfile(user.id);
    return apiSuccess(profile);
  } catch (error) {
    return handleApiError(error, { operation: "GET /api/v1/users/me" });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireSession();
    const body = await parseJsonBody(request, updateProfileSchema);

    const profile = await updateUserProfile(user.id, body, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });

    return apiSuccess(profile);
  } catch (error) {
    return handleApiError(error, { operation: "PATCH /api/v1/users/me" });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireSession();
    await parseJsonBody(request, deleteAccountSchema);

    const result = await deleteUserAccount(user.id, {
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });

    // Best-effort clear of browser auth cookies on the current request
    try {
      await auth.api.signOut({ headers: request.headers });
    } catch {
      // Sessions are already deleted in DB
    }

    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error, { operation: "DELETE /api/v1/users/me" });
  }
}
