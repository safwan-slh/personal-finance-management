import { z } from "zod";
import {
  currencyCodeSchema,
  isoDateSchema,
  positiveAmountSchema,
  uuidSchema,
} from "@/lib/validations/common";
import { dateOnlyStringSchema } from "@/lib/validations/budget";

export const savingsGoalStatusSchema = z.enum(
  ["ACTIVE", "COMPLETED", "CANCELLED"],
  {
    error: "สถานะเป้าหมายต้องเป็น ACTIVE, COMPLETED หรือ CANCELLED",
  }
);

export const savingsMovementTypeSchema = z.enum(
  ["CONTRIBUTION", "WITHDRAWAL"],
  {
    error: "ประเภทรายการต้องเป็น CONTRIBUTION หรือ WITHDRAWAL",
  }
);

const optionalNullableTargetDateSchema = z
  .union([dateOnlyStringSchema, z.literal(""), z.null()])
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined;
    return v === "" ? null : v;
  });

const optionalNullableDescriptionSchema = z
  .string()
  .trim()
  .max(500, "รายละเอียดต้องไม่เกิน 500 ตัวอักษร")
  .nullable()
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined;
    return v === "" ? null : v;
  });

const optionalNullableNoteSchema = z
  .string()
  .trim()
  .max(500, "หมายเหตุต้องไม่เกิน 500 ตัวอักษร")
  .nullable()
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined;
    return v === "" ? null : v;
  });

export const createSavingsGoalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "กรุณาระบุชื่อเป้าหมายการออม")
    .max(100, "ชื่อเป้าหมายต้องไม่เกิน 100 ตัวอักษร"),
  targetAmount: positiveAmountSchema,
  currency: currencyCodeSchema.default("THB"),
  targetDate: optionalNullableTargetDateSchema,
  description: optionalNullableDescriptionSchema,
});

export const updateSavingsGoalSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "กรุณาระบุชื่อเป้าหมายการออม")
      .max(100, "ชื่อเป้าหมายต้องไม่เกิน 100 ตัวอักษร")
      .optional(),
    targetAmount: positiveAmountSchema.optional(),
    targetDate: optionalNullableTargetDateSchema,
    description: optionalNullableDescriptionSchema,
    status: savingsGoalStatusSchema.optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.targetAmount !== undefined ||
      data.targetDate !== undefined ||
      data.description !== undefined ||
      data.status !== undefined,
    {
      message: "กรุณาระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 รายการ",
    }
  );

export const listSavingsGoalsQuerySchema = z.object({
  status: savingsGoalStatusSchema.optional(),
  includeCancelled: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  search: z
    .string()
    .trim()
    .max(100, "คำค้นหาต้องไม่เกิน 100 ตัวอักษร")
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
});

export const createSavingsContributionSchema = z.object({
  walletId: uuidSchema,
  type: savingsMovementTypeSchema.default("CONTRIBUTION"),
  amount: positiveAmountSchema,
  movementDate: isoDateSchema,
  note: optionalNullableNoteSchema,
});

export type CreateSavingsGoalInput = z.infer<typeof createSavingsGoalSchema>;
export type UpdateSavingsGoalInput = z.infer<typeof updateSavingsGoalSchema>;
export type ListSavingsGoalsQuery = z.infer<typeof listSavingsGoalsQuerySchema>;
export type CreateSavingsContributionInput = z.infer<
  typeof createSavingsContributionSchema
>;
