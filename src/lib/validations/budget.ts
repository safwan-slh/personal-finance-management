import { z } from "zod";
import { positiveAmountSchema, uuidSchema } from "@/lib/validations/common";

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const budgetPeriodSchema = z.enum(
  ["WEEKLY", "MONTHLY", "YEARLY", "CUSTOM"],
  {
    error: "รอบงบประมาณต้องเป็น WEEKLY, MONTHLY, YEARLY หรือ CUSTOM",
  }
);

export const dateOnlyStringSchema = z
  .string()
  .trim()
  .regex(DATE_ONLY_REGEX, "รูปแบบวันที่ต้องเป็น YYYY-MM-DD")
  .refine((val) => !Number.isNaN(Date.parse(`${val}T00:00:00.000Z`)), {
    message: "วันที่ไม่ถูกต้อง",
  });

const categoryIdsSchema = z
  .array(uuidSchema)
  .max(50, "เลือกหมวดหมู่ได้สูงสุด 50 หมวดหมู่")
  .transform((ids) => Array.from(new Set(ids)));

export const createBudgetSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "กรุณาระบุชื่องบประมาณ")
      .max(100, "ชื่องบประมาณต้องไม่เกิน 100 ตัวอักษร"),
    amount: positiveAmountSchema,
    period: budgetPeriodSchema.default("MONTHLY"),
    startDate: dateOnlyStringSchema,
    endDate: dateOnlyStringSchema,
    categoryIds: categoryIdsSchema.default([]),
    alertThreshold: z.coerce
      .number()
      .int("เปอร์เซ็นต์แจ้งเตือนต้องเป็นจำนวนเต็ม")
      .min(1, "เปอร์เซ็นต์แจ้งเตือนต้องอยู่ระหว่าง 1–100")
      .max(100, "เปอร์เซ็นต์แจ้งเตือนต้องอยู่ระหว่าง 1–100")
      .default(80),
    isActive: z.boolean().default(true),
  })
  .refine((data) => data.startDate <= data.endDate, {
    path: ["endDate"],
    message: "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น",
  });

export const updateBudgetSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "กรุณาระบุชื่องบประมาณ")
      .max(100, "ชื่องบประมาณต้องไม่เกิน 100 ตัวอักษร")
      .optional(),
    amount: positiveAmountSchema.optional(),
    period: budgetPeriodSchema.optional(),
    startDate: dateOnlyStringSchema.optional(),
    endDate: dateOnlyStringSchema.optional(),
    categoryIds: categoryIdsSchema.optional(),
    alertThreshold: z.coerce
      .number()
      .int("เปอร์เซ็นต์แจ้งเตือนต้องเป็นจำนวนเต็ม")
      .min(1, "เปอร์เซ็นต์แจ้งเตือนต้องอยู่ระหว่าง 1–100")
      .max(100, "เปอร์เซ็นต์แจ้งเตือนต้องอยู่ระหว่าง 1–100")
      .optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.amount !== undefined ||
      data.period !== undefined ||
      data.startDate !== undefined ||
      data.endDate !== undefined ||
      data.categoryIds !== undefined ||
      data.alertThreshold !== undefined ||
      data.isActive !== undefined,
    {
      message: "กรุณาระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 รายการ",
    }
  )
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate <= data.endDate;
      }
      return true;
    },
    {
      path: ["endDate"],
      message: "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น",
    }
  );

export const listBudgetsQuerySchema = z.object({
  includeInactive: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  period: budgetPeriodSchema.optional(),
  search: z
    .string()
    .trim()
    .max(100, "คำค้นหาต้องไม่เกิน 100 ตัวอักษร")
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
export type ListBudgetsQuery = z.infer<typeof listBudgetsQuerySchema>;
