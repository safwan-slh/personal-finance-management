import { z } from "zod";
import { currencyCodeSchema, isoDateSchema, uuidSchema } from "@/lib/validations/common";

const optionalUuidSchema = z
  .union([uuidSchema, z.literal("")])
  .optional()
  .transform((value) => (value === "" ? undefined : value));

const optionalDateSchema = z
  .union([isoDateSchema, z.literal("")])
  .optional()
  .transform((value) => (value === "" ? undefined : value));

const optionalCurrencySchema = z
  .union([currencyCodeSchema, z.literal("")])
  .optional()
  .transform((value) => (value === "" ? undefined : value));

const optionalYearSchema = z
  .union([
    z.coerce
      .number()
      .int("ปีต้องเป็นจำนวนเต็ม")
      .min(2000, "ปีต้องไม่น้อยกว่า 2000")
      .max(2100, "ปีต้องไม่เกิน 2100"),
    z.literal(""),
  ])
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

export const analyticsPeriodSchema = z.enum(["DAILY", "MONTHLY", "YEARLY"], {
  error: "รูปแบบช่วงเวลาต้องเป็น DAILY, MONTHLY หรือ YEARLY",
});

const analyticsBaseFields = {
  startDate: optionalDateSchema,
  endDate: optionalDateSchema,
  walletId: optionalUuidSchema,
  categoryId: optionalUuidSchema,
  currency: optionalCurrencySchema,
};

export const analyticsOverviewQuerySchema = z
  .object({
    ...analyticsBaseFields,
  })
  .refine(isValidDateRange, dateRangeError);

export const analyticsIncomeExpenseQuerySchema = z
  .object({
    ...analyticsBaseFields,
    period: analyticsPeriodSchema.optional(),
    year: optionalYearSchema,
  })
  .refine(isValidDateRange, dateRangeError);

export const analyticsCategoryBreakdownQuerySchema = z
  .object({
    ...analyticsBaseFields,
    limit: z.coerce
      .number()
      .int("จำนวนหมวดหมู่ต้องเป็นจำนวนเต็ม")
      .min(1, "จำนวนหมวดหมู่ต้องอย่างน้อย 1")
      .max(50, "จำนวนหมวดหมู่ต้องไม่เกิน 50")
      .default(12),
  })
  .refine(isValidDateRange, dateRangeError);

export const analyticsCashFlowQuerySchema = z
  .object({
    ...analyticsBaseFields,
    period: analyticsPeriodSchema.optional(),
    year: optionalYearSchema,
  })
  .refine(isValidDateRange, dateRangeError);

export const analyticsTrendsQuerySchema = z
  .object({
    ...analyticsBaseFields,
    limit: z.coerce
      .number()
      .int("จำนวนหมวดหมู่ต้องเป็นจำนวนเต็ม")
      .min(1, "จำนวนหมวดหมู่ต้องอย่างน้อย 1")
      .max(10, "จำนวนหมวดหมู่ต้องไม่เกิน 10")
      .default(5),
  })
  .refine(isValidDateRange, dateRangeError);

export const analyticsReportTypeSchema = z.enum(
  ["transactions", "summary", "categories"],
  {
    error: "ประเภทรายงานต้องเป็น transactions, summary หรือ categories",
  }
);

export const analyticsExportQuerySchema = z
  .object({
    ...analyticsBaseFields,
    reportType: analyticsReportTypeSchema.default("transactions"),
    period: analyticsPeriodSchema.optional(),
    year: optionalYearSchema,
  })
  .refine(isValidDateRange, dateRangeError);

export type AnalyticsPeriod = z.infer<typeof analyticsPeriodSchema>;
export type AnalyticsReportType = z.infer<typeof analyticsReportTypeSchema>;
export type AnalyticsOverviewQuery = z.infer<typeof analyticsOverviewQuerySchema>;
export type AnalyticsIncomeExpenseQuery = z.infer<
  typeof analyticsIncomeExpenseQuerySchema
>;
export type AnalyticsCategoryBreakdownQuery = z.infer<
  typeof analyticsCategoryBreakdownQuerySchema
>;
export type AnalyticsCashFlowQuery = z.infer<typeof analyticsCashFlowQuerySchema>;
export type AnalyticsTrendsQuery = z.infer<typeof analyticsTrendsQuerySchema>;
export type AnalyticsExportQuery = z.infer<typeof analyticsExportQuerySchema>;
