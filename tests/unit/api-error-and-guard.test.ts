import { describe, expect, it } from "vitest";
import { z } from "zod";
import { AppError, ErrorCodes, handleApiError } from "@/lib/api-error";
import { apiSuccess } from "@/lib/api-response";
import {
  assertOwnership,
  requireAuth,
  requireRole,
  type AuthenticatedUser,
} from "@/server/middleware/auth-guard";

const activeUser: AuthenticatedUser = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  email: "user@example.com",
  name: "Test User",
  role: "USER",
  status: "ACTIVE",
};

describe("API Response & Error Handler", () => {
  it("formats success responses cleanly", async () => {
    const res = apiSuccess({ id: "1", amount: "100.00" });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      success: true,
      data: { id: "1", amount: "100.00" },
      meta: null,
    });
  });

  it("maps AppError to structured error response", async () => {
    const res = handleApiError(
      new AppError(ErrorCodes.NOT_FOUND, "ไม่พบกระเป๋าเงิน", 404)
    );
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("NOT_FOUND");
  });

  it("maps ZodError to 400 VALIDATION_ERROR with field details", async () => {
    const schema = z.object({ amount: z.string().min(1) });
    const parsed = schema.safeParse({ amount: "" });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const res = handleApiError(parsed.error);
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error.code).toBe("VALIDATION_ERROR");
      expect(body.error.details[0]?.field).toBe("amount");
    }
  });

  it("hides internal error details on unknown errors", async () => {
    const res = handleApiError(new Error("sensitive db stack trace"));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error.code).toBe("INTERNAL_ERROR");
    expect(body.error.message).not.toContain("sensitive");
  });
});

describe("Auth, Role & Ownership Guards", () => {
  it("rejects unauthenticated requests with 401", async () => {
    await expect(requireAuth(async () => null)).rejects.toMatchObject({
      code: ErrorCodes.UNAUTHORIZED,
      statusCode: 401,
    });
  });

  it("rejects suspended users with 403", async () => {
    await expect(
      requireAuth(async () => ({ ...activeUser, status: "SUSPENDED" }))
    ).rejects.toMatchObject({
      code: ErrorCodes.FORBIDDEN,
      statusCode: 403,
    });
  });

  it("enforces role permissions", () => {
    expect(() => requireRole(activeUser, ["USER", "ADMIN"])).not.toThrow();
    expect(() => requireRole(activeUser, ["ADMIN"])).toThrow(AppError);
  });

  it("prevents IDOR by throwing 404 when ownership does not match", () => {
    expect(() =>
      assertOwnership(activeUser.id, activeUser.id)
    ).not.toThrow();
    try {
      assertOwnership("other-user-id", activeUser.id);
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(404);
      expect((err as AppError).code).toBe(ErrorCodes.NOT_FOUND);
    }
  });
});
