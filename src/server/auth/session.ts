import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  requireAuth,
  requireRole,
  type AuthenticatedUser,
} from "@/server/middleware/auth-guard";

/**
 * Retrieve the raw Better Auth session for the current request.
 */
export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Resolve the authoritative user record from the database for the active session.
 * Reading role & status from Prisma ensures suspensions, deletions, and role
 * changes take effect immediately regardless of cookie cache TTL.
 */
export async function resolveCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    return null;
  }

  return user;
}

/**
 * Require an authenticated, ACTIVE user in Route Handlers or Server Actions.
 */
export async function requireSession(): Promise<AuthenticatedUser> {
  return requireAuth(resolveCurrentUser);
}

/**
 * Require an authenticated, ACTIVE ADMIN user in Route Handlers or Server Actions.
 */
export async function requireAdminSession(): Promise<AuthenticatedUser> {
  const user = await requireSession();
  requireRole(user, ["ADMIN"]);
  return user;
}
