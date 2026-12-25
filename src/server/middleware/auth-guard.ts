import type { UserRole, UserStatus } from "@prisma/client";
import { AppError, ErrorCodes } from "@/lib/api-error";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string | null;
  role: UserRole;
  status: UserStatus;
}

export type SessionResolver = () => Promise<AuthenticatedUser | null>;

/**
 * Verify that the request has a valid, active authenticated user.
 */
export async function requireAuth(
  resolveSession: SessionResolver
): Promise<AuthenticatedUser> {
  const user = await resolveSession();

  if (!user) {
    throw new AppError(
      ErrorCodes.UNAUTHORIZED,
      "กรุณาเข้าสู่ระบบก่อนดำเนินการ",
      401
    );
  }

  if (user.status !== "ACTIVE") {
    throw new AppError(
      ErrorCodes.FORBIDDEN,
      "บัญชีของคุณถูกระงับหรือไม่สามารถใช้งานได้",
      403
    );
  }

  return user;
}

/**
 * Verify that the authenticated user holds one of the required roles.
 */
export function requireRole(
  user: AuthenticatedUser,
  allowedRoles: readonly UserRole[]
): void {
  if (!allowedRoles.includes(user.role)) {
    throw new AppError(
      ErrorCodes.FORBIDDEN,
      "คุณไม่มีสิทธิ์ดำเนินการนี้",
      403
    );
  }
}

/**
 * Verify resource ownership. Returns 404 (not 403) to prevent IDOR enumeration
 * per AGENTS.md Section 10.3.
 */
export function assertOwnership(
  resourceOwnerId: string | null | undefined,
  authenticatedUserId: string,
  notFoundMessage = "ไม่พบข้อมูลที่ต้องการ"
): void {
  if (!resourceOwnerId || resourceOwnerId !== authenticatedUserId) {
    throw new AppError(ErrorCodes.NOT_FOUND, notFoundMessage, 404);
  }
}
