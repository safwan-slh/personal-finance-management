import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { NextResponse } from "next/server";
import {
  apiError,
  type ApiErrorBody,
  type ApiErrorDetail,
} from "@/lib/api-response";
import { logger, type LogContext } from "@/lib/logger";

export const ErrorCodes = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  BAD_REQUEST: "BAD_REQUEST",
  INSUFFICIENT_BALANCE: "INSUFFICIENT_BALANCE",
  LIMIT_EXCEEDED: "LIMIT_EXCEEDED",
  RATE_LIMITED: "RATE_LIMITED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details: ApiErrorDetail[];

  constructor(
    code: ErrorCode,
    message: string,
    statusCode = 400,
    details: ApiErrorDetail[] = []
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function handleApiError(
  error: unknown,
  context?: LogContext
): NextResponse<ApiErrorBody> {
  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      logger.error(error.message, { ...context, errorCode: error.code });
    }
    return apiError(error.code, error.message, error.statusCode, error.details);
  }

  if (error instanceof ZodError) {
    const details: ApiErrorDetail[] = error.issues.map((issue) => ({
      field: issue.path.join(".") || undefined,
      message: issue.message,
    }));
    return apiError(
      ErrorCodes.VALIDATION_ERROR,
      "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบข้อมูลที่กรอก",
      400,
      details
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return apiError(
        ErrorCodes.CONFLICT,
        "ข้อมูลนี้มีอยู่ในระบบแล้ว",
        409
      );
    }
    if (error.code === "P2025") {
      return apiError(ErrorCodes.NOT_FOUND, "ไม่พบข้อมูลที่ต้องการ", 404);
    }
    if (error.code === "P2003") {
      return apiError(
        ErrorCodes.BAD_REQUEST,
        "ข้อมูลอ้างอิงไม่ถูกต้องหรือไม่สามารถดำเนินการได้",
        400
      );
    }
  }

  logger.error("Unhandled API error", {
    ...context,
    errorCode: ErrorCodes.INTERNAL_ERROR,
    errorName: error instanceof Error ? error.name : typeof error,
  });

  return apiError(
    ErrorCodes.INTERNAL_ERROR,
    "เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง",
    500
  );
}
