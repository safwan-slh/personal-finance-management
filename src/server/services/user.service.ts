import { Prisma, type Theme, type UserRole, type UserStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { withTransaction } from "@/server/db/transaction";
import { AppError, ErrorCodes } from "@/lib/api-error";
import type {
  UpdatePreferencesInput,
  UpdateProfileInput,
} from "@/lib/validations/user";

export interface UserProfileDto {
  id: string;
  name: string | null;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferencesDto {
  language: string;
  currency: string;
  timezone: string;
  dateFormat: string;
  theme: Theme;
  notificationSettings: Record<string, boolean> | null;
  updatedAt: string;
}

export interface RequestAuditContext {
  ipAddress?: string | null;
  userAgent?: string | null;
}

const IPV4_OR_IPV6_REGEX = /^([0-9]{1,3}\.){3}[0-9]{1,3}$|^[0-9a-fA-F:]+$/;

export function extractSafeIpAddress(
  forwardedFor: string | null | undefined
): string | null {
  if (!forwardedFor) return null;
  const candidate = forwardedFor.split(",")[0]?.trim();
  if (!candidate || !IPV4_OR_IPV6_REGEX.test(candidate)) {
    return null;
  }
  return candidate;
}

function toProfileDto(user: {
  id: string;
  name: string | null;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}): UserProfileDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    image: user.image,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function toPreferencesDto(pref: {
  language: string;
  currency: string;
  timezone: string;
  dateFormat: string | null;
  theme: Theme;
  notificationSettings: Prisma.JsonValue | null;
  updatedAt: Date;
}): UserPreferencesDto {
  return {
    language: pref.language,
    currency: pref.currency,
    timezone: pref.timezone,
    dateFormat: pref.dateFormat ?? "DD/MM/YYYY",
    theme: pref.theme,
    notificationSettings:
      pref.notificationSettings &&
      typeof pref.notificationSettings === "object" &&
      !Array.isArray(pref.notificationSettings)
        ? (pref.notificationSettings as Record<string, boolean>)
        : null,
    updatedAt: pref.updatedAt.toISOString(),
  };
}

export async function getUserProfile(userId: string): Promise<UserProfileDto> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError(ErrorCodes.NOT_FOUND, "ไม่พบข้อมูลผู้ใช้งาน", 404);
  }

  return toProfileDto(user);
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput,
  auditContext?: RequestAuditContext
): Promise<UserProfileDto> {
  const data: Prisma.UserUpdateInput = {};
  if (input.name !== undefined) {
    data.name = input.name;
  }
  if (input.image !== undefined) {
    data.image = input.image;
  }

  const updated = await withTransaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "USER_PROFILE_UPDATED",
        entityType: "USER",
        entityId: userId,
        metadata: {
          updatedFields: Object.keys(data),
        },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });

    return user;
  });

  return toProfileDto(updated);
}

export async function getUserPreferences(
  userId: string
): Promise<UserPreferencesDto> {
  const pref = await prisma.userPreference.upsert({
    where: { userId },
    update: {},
    create: {
      userId,
      language: "th",
      currency: "THB",
      timezone: "Asia/Bangkok",
      dateFormat: "DD/MM/YYYY",
      theme: "SYSTEM",
    },
    select: {
      language: true,
      currency: true,
      timezone: true,
      dateFormat: true,
      theme: true,
      notificationSettings: true,
      updatedAt: true,
    },
  });

  return toPreferencesDto(pref);
}

export async function updateUserPreferences(
  userId: string,
  input: UpdatePreferencesInput
): Promise<UserPreferencesDto> {
  const updateData: Prisma.UserPreferenceUpdateInput = {};
  if (input.language !== undefined) updateData.language = input.language;
  if (input.currency !== undefined) updateData.currency = input.currency;
  if (input.timezone !== undefined) updateData.timezone = input.timezone;
  if (input.dateFormat !== undefined) updateData.dateFormat = input.dateFormat;
  if (input.theme !== undefined) updateData.theme = input.theme;
  if (input.notificationSettings !== undefined) {
    updateData.notificationSettings =
      input.notificationSettings as Prisma.InputJsonValue;
  }

  const pref = await prisma.userPreference.upsert({
    where: { userId },
    update: updateData,
    create: {
      userId,
      language: input.language ?? "th",
      currency: input.currency ?? "THB",
      timezone: input.timezone ?? "Asia/Bangkok",
      dateFormat: input.dateFormat ?? "DD/MM/YYYY",
      theme: input.theme ?? "SYSTEM",
      notificationSettings: input.notificationSettings
        ? (input.notificationSettings as Prisma.InputJsonValue)
        : undefined,
    },
    select: {
      language: true,
      currency: true,
      timezone: true,
      dateFormat: true,
      theme: true,
      notificationSettings: true,
      updatedAt: true,
    },
  });

  return toPreferencesDto(pref);
}

/**
 * Soft-delete a user account, revoke all active sessions, and write an audit log.
 * Financial records remain intact per data retention & referential integrity rules.
 */
export async function deleteUserAccount(
  userId: string,
  auditContext?: RequestAuditContext
): Promise<{ deleted: true }> {
  await withTransaction(async (tx) => {
    const existing = await tx.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true },
    });

    if (!existing || existing.status === "DELETED") {
      throw new AppError(ErrorCodes.NOT_FOUND, "ไม่พบข้อมูลผู้ใช้งาน", 404);
    }

    await tx.user.update({
      where: { id: userId },
      data: { status: "DELETED" },
    });

    await tx.session.deleteMany({
      where: { userId },
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "USER_ACCOUNT_DELETED",
        entityType: "USER",
        entityId: userId,
        metadata: { method: "self_service_soft_delete" },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });
  });

  return { deleted: true };
}
