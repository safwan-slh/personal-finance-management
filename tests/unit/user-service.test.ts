import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError, ErrorCodes } from "@/lib/api-error";

const requireSessionMock = vi.fn();
const getUserProfileMock = vi.fn();
const updateUserProfileMock = vi.fn();
const deleteUserAccountMock = vi.fn();
const getUserPreferencesMock = vi.fn();
const updateUserPreferencesMock = vi.fn();
const signOutMock = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {},
}));

vi.mock("@/server/auth/session", () => ({
  requireSession: () => requireSessionMock(),
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      signOut: (...args: unknown[]) => signOutMock(...args),
    },
  },
}));

vi.mock("@/server/services/user.service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/server/services/user.service")>();
  return {
    ...actual,
    getUserProfile: (...args: unknown[]) => getUserProfileMock(...args),
    updateUserProfile: (...args: unknown[]) => updateUserProfileMock(...args),
    deleteUserAccount: (...args: unknown[]) => deleteUserAccountMock(...args),
    getUserPreferences: (...args: unknown[]) => getUserPreferencesMock(...args),
    updateUserPreferences: (...args: unknown[]) =>
      updateUserPreferencesMock(...args),
  };
});

import {
  DELETE as deleteMe,
  GET as getMe,
  PATCH as patchMe,
} from "@/app/api/v1/users/me/route";
import {
  GET as getPreferences,
  PATCH as patchPreferences,
} from "@/app/api/v1/users/me/preferences/route";
import { extractSafeIpAddress } from "@/server/services/user.service";

const ACTIVE_USER = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "user@example.com",
  name: "Test User",
  role: "USER" as const,
  status: "ACTIVE" as const,
};

describe("extractSafeIpAddress", () => {
  it("extracts first valid IPv4/IPv6 address and rejects invalid input", () => {
    expect(extractSafeIpAddress("203.0.113.10, 10.0.0.1")).toBe("203.0.113.10");
    expect(extractSafeIpAddress("::1")).toBe("::1");
    expect(extractSafeIpAddress("not-an-ip")).toBeNull();
    expect(extractSafeIpAddress(null)).toBeNull();
  });
});

describe("/api/v1/users/me route handlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 UNAUTHORIZED when guest accesses GET /api/v1/users/me", async () => {
    requireSessionMock.mockRejectedValue(
      new AppError(ErrorCodes.UNAUTHORIZED, "กรุณาเข้าสู่ระบบก่อนดำเนินการ", 401)
    );

    const res = await getMe();
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("UNAUTHORIZED");
  });

  it("returns user profile when authenticated", async () => {
    requireSessionMock.mockResolvedValue(ACTIVE_USER);
    getUserProfileMock.mockResolvedValue({
      ...ACTIVE_USER,
      emailVerified: true,
      image: null,
      createdAt: "2026-12-25T00:00:00.000Z",
      updatedAt: "2026-12-25T00:00:00.000Z",
    });

    const res = await getMe();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.email).toBe("user@example.com");
    expect(getUserProfileMock).toHaveBeenCalledWith(ACTIVE_USER.id);
  });

  it("blocks privilege escalation attempt on PATCH /api/v1/users/me", async () => {
    requireSessionMock.mockResolvedValue(ACTIVE_USER);

    const req = new Request("http://localhost:3000/api/v1/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Hacker", role: "ADMIN" }),
    });

    const res = await patchMe(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("VALIDATION_ERROR");
    expect(updateUserProfileMock).not.toHaveBeenCalled();
  });

  it("soft-deletes account on DELETE /api/v1/users/me with valid confirmation", async () => {
    requireSessionMock.mockResolvedValue(ACTIVE_USER);
    deleteUserAccountMock.mockResolvedValue({ deleted: true });
    signOutMock.mockResolvedValue(undefined);

    const req = new Request("http://localhost:3000/api/v1/users/me", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmation: "DELETE" }),
    });

    const res = await deleteMe(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data).toEqual({ deleted: true });
    expect(deleteUserAccountMock).toHaveBeenCalledTimes(1);
  });
});

describe("/api/v1/users/me/preferences route handlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    requireSessionMock.mockRejectedValue(
      new AppError(ErrorCodes.UNAUTHORIZED, "กรุณาเข้าสู่ระบบก่อนดำเนินการ", 401)
    );

    const res = await getPreferences();
    expect(res.status).toBe(401);
  });

  it("updates preferences for authenticated user", async () => {
    requireSessionMock.mockResolvedValue(ACTIVE_USER);
    updateUserPreferencesMock.mockResolvedValue({
      language: "th",
      currency: "USD",
      timezone: "Asia/Bangkok",
      dateFormat: "DD/MM/YYYY",
      theme: "DARK",
      notificationSettings: null,
      updatedAt: "2026-12-25T00:00:00.000Z",
    });

    const req = new Request(
      "http://localhost:3000/api/v1/users/me/preferences",
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currency: "USD", theme: "DARK" }),
      }
    );

    const res = await patchPreferences(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.currency).toBe("USD");
    expect(updateUserPreferencesMock).toHaveBeenCalledWith(ACTIVE_USER.id, {
      currency: "USD",
      theme: "DARK",
    });
  });
});
