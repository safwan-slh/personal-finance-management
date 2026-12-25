import { apiSuccess } from "@/lib/api-response";
import { handleApiError } from "@/lib/api-error";
import { parseJsonBody } from "@/lib/validations/common";
import { updatePreferencesSchema } from "@/lib/validations/user";
import { requireSession } from "@/server/auth/session";
import {
  getUserPreferences,
  updateUserPreferences,
} from "@/server/services/user.service";

export async function GET() {
  try {
    const user = await requireSession();
    const preferences = await getUserPreferences(user.id);
    return apiSuccess(preferences);
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/users/me/preferences",
    });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireSession();
    const body = await parseJsonBody(request, updatePreferencesSchema);
    const preferences = await updateUserPreferences(user.id, body);
    return apiSuccess(preferences);
  } catch (error) {
    return handleApiError(error, {
      operation: "PATCH /api/v1/users/me/preferences",
    });
  }
}
