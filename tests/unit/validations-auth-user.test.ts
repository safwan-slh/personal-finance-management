import { describe, expect, it } from "vitest";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validations/auth";
import {
  deleteAccountSchema,
  updatePreferencesSchema,
  updateProfileSchema,
} from "@/lib/validations/user";

describe("Auth validation schemas", () => {
  it("accepts valid sign-up input and normalizes email", () => {
    const parsed = signUpSchema.parse({
      name: "สมชาย ใจดี",
      email: "  User@Example.com ",
      password: "Password123",
      confirmPassword: "Password123",
      acceptTerms: true,
    });
    expect(parsed.email).toBe("user@example.com");
  });

  it("rejects weak password or mismatched confirmPassword", () => {
    expect(
      signUpSchema.safeParse({
        name: "สมชาย",
        email: "user@example.com",
        password: "onlyletters",
        confirmPassword: "onlyletters",
        acceptTerms: true,
      }).success
    ).toBe(false);

    expect(
      signUpSchema.safeParse({
        name: "สมชาย",
        email: "user@example.com",
        password: "Password123",
        confirmPassword: "Password456",
        acceptTerms: true,
      }).success
    ).toBe(false);

    expect(
      signUpSchema.safeParse({
        name: "สมชาย",
        email: "user@example.com",
        password: "Password123",
        confirmPassword: "Password123",
        acceptTerms: false,
      }).success
    ).toBe(false);
  });

  it("validates sign-in and forgot-password schemas", () => {
    expect(
      signInSchema.safeParse({
        email: "user@example.com",
        password: "Password123",
      }).success
    ).toBe(true);

    expect(
      forgotPasswordSchema.safeParse({ email: "invalid-email" }).success
    ).toBe(false);
  });

  it("rejects change-password when new password matches current password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "Password123",
      newPassword: "Password123",
      confirmPassword: "Password123",
    });
    expect(result.success).toBe(false);
  });

  it("validates reset-password token and confirmation", () => {
    expect(
      resetPasswordSchema.safeParse({
        token: "valid-token",
        newPassword: "NewPassword1",
        confirmPassword: "NewPassword1",
      }).success
    ).toBe(true);

    expect(
      resetPasswordSchema.safeParse({
        token: "",
        newPassword: "NewPassword1",
        confirmPassword: "NewPassword1",
      }).success
    ).toBe(false);
  });
});

describe("User profile & preferences validation schemas", () => {
  it("accepts valid profile updates and converts empty image to null", () => {
    const parsed = updateProfileSchema.parse({
      name: "สมหญิง มั่งมี",
      image: "",
    });
    expect(parsed.name).toBe("สมหญิง มั่งมี");
    expect(parsed.image).toBeNull();
  });

  it("rejects privilege escalation fields (role, status, email) on profile update", () => {
    expect(
      updateProfileSchema.safeParse({
        name: "Attacker",
        role: "ADMIN",
      }).success
    ).toBe(false);

    expect(
      updateProfileSchema.safeParse({
        name: "Attacker",
        status: "ACTIVE",
      }).success
    ).toBe(false);

    expect(
      updateProfileSchema.safeParse({
        name: "Attacker",
        email: "admin@example.com",
      }).success
    ).toBe(false);
  });

  it("rejects non-http(s) avatar URLs", () => {
    expect(
      updateProfileSchema.safeParse({
        image: "javascript:alert(1)",
      }).success
    ).toBe(false);
  });

  it("validates preferences and rejects invalid timezone or currency", () => {
    const valid = updatePreferencesSchema.parse({
      language: "th",
      currency: "thb",
      timezone: "Asia/Bangkok",
      dateFormat: "DD/MM/YYYY",
      theme: "DARK",
    });
    expect(valid.currency).toBe("THB");

    expect(
      updatePreferencesSchema.safeParse({
        timezone: "Mars/Olympus_Mons",
      }).success
    ).toBe(false);

    expect(
      updatePreferencesSchema.safeParse({
        currency: "BAHT",
      }).success
    ).toBe(false);
  });

  it("requires exact DELETE confirmation for account deletion", () => {
    expect(
      deleteAccountSchema.safeParse({ confirmation: "DELETE" }).success
    ).toBe(true);
    expect(
      deleteAccountSchema.safeParse({ confirmation: "delete" }).success
    ).toBe(false);
  });
});
