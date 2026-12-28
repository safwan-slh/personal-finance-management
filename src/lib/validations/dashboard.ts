import { z } from "zod";
import { isoDateSchema, uuidSchema } from "@/lib/validations/common";

const optionalUuidSchema = z
  .union([uuidSchema, z.literal("")])
  .optional()
  .transform((value) => (value === "" ? undefined : value));

const optionalDateSchema = z
  .union([isoDateSchema, z.literal("")])
  .optional()
  .transform((value) => (value === "" ? undefined : value));

function isValidDateRange(data: { startDate?: string; endDate?: string }): boolean {
  if (!data.startDate || !data.endDate) {
    return true;
  }
  return Date.parse(data.startDate) <= Date.parse(data.endDate);
}

const dateRangeError = {
  path: ["endDate"],
  message: "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น",
};

export const dashboardGranularitySchema = z.enum(["day", "month"], {
  error: "รูปแบบช่วงเวลาต้องเป็น day หรือ month",
});

export const dashboardSummaryQuerySchema = z
  .object({
    startDate: optionalDateSchema,
    endDate: optionalDateSchema,
    walletId: optionalUuidSchema,
  })
  .refine(isValidDateRange, dateRangeError);

export const dashboardCashFlowQuerySchema = z
  .object({
    startDate: optionalDateSchema,
    endDate: optionalDateSchema,
    walletId: optionalUuidSchema,
    granularity: dashboardGranularitySchema.optional(),
  })
  .refine(isValidDateRange, dateRangeError);

export const dashboardRecentTransactionsQuerySchema = z
  .object({
    startDate: optionalDateSchema,
    endDate: optionalDateSchema,
    walletId: optionalUuidSchema,
    limit: z.coerce
      .number()
      .int("จำนวนรายการต้องเป็นจำนวนเต็ม")
      .min(1, "จำนวนรายการต้องอย่างน้อย 1")
      .max(20, "จำนวนรายการต้องไม่เกิน 20")
      .default(5),
  })
  .refine(isValidDateRange, dateRangeError);

export const dashboardExpenseBreakdownQuerySchema = z
  .object({
    startDate: optionalDateSchema,
    endDate: optionalDateSchema,
    walletId: optionalUuidSchema,
    limit: z.coerce
      .number()
      .int("จำนวนหมวดหมู่ต้องเป็นจำนวนเต็ม")
      .min(1, "จำนวนหมวดหมู่ต้องอย่างน้อย 1")
      .max(20, "จำนวนหมวดหมู่ต้องไม่เกิน 20")
      .default(8),
  })
  .refine(isValidDateRange, dateRangeError);

export const dashboardBudgetOverviewQuerySchema = z
  .object({
    startDate: optionalDateSchema,
    endDate: optionalDateSchema,
    limit: z.coerce
      .number()
      .int("จำนวนรายการต้องเป็นจำนวนเต็ม")
      .min(1, "จำนวนรายการต้องอย่างน้อย 1")
      .max(20, "จำนวนรายการต้องไม่เกิน 20")
      .default(5),
  })
  .refine(isValidDateRange, dateRangeError);

export const dashboardSavingsOverviewQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int("จำนวนรายการต้องเป็นจำนวนเต็ม")
    .min(1, "จำนวนรายการต้องอย่างน้อย 1")
    .max(20, "จำนวนรายการต้องไม่เกิน 20")
    .default(5),
});

export type DashboardGranularity = z.infer<typeof dashboardGranularitySchema>;
export type DashboardSummaryQuery = z.infer<typeof dashboardSummaryQuerySchema>;
export type DashboardCashFlowQuery = z.infer<typeof dashboardCashFlowQuerySchema>;
export type DashboardRecentTransactionsQuery = z.infer<
  typeof dashboardRecentTransactionsQuerySchema
>;
export type DashboardExpenseBreakdownQuery = z.infer<
  typeof dashboardExpenseBreakdownQuerySchema
>;
export type DashboardBudgetOverviewQuery = z.infer<
  typeof dashboardBudgetOverviewQuerySchema
>;
export type DashboardSavingsOverviewQuery = z.infer<
  typeof dashboardSavingsOverviewQuerySchema
>;
