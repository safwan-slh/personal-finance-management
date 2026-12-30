import { describe, expect, it } from "vitest";
import {
  analyticsCashFlowQuerySchema,
  analyticsCategoryBreakdownQuerySchema,
  analyticsExportQuerySchema,
  analyticsIncomeExpenseQuerySchema,
  analyticsOverviewQuerySchema,
  analyticsTrendsQuerySchema,
} from "@/lib/validations/analytics";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";

describe("Analytics Validation Schemas", () => {
  it("accepts empty queries and normalizes empty strings to undefined", () => {
    const overview = analyticsOverviewQuerySchema.parse({
      startDate: "",
      endDate: "",
      walletId: "",
      categoryId: "",
      currency: "",
    });
    expect(overview).toEqual({
      startDate: undefined,
      endDate: undefined,
      walletId: undefined,
      categoryId: undefined,
      currency: undefined,
    });
  });

  it("accepts valid period and year filters for income-expense and cash-flow", () => {
    const parsed = analyticsIncomeExpenseQuerySchema.parse({
      period: "MONTHLY",
      year: "2026",
      walletId: VALID_UUID,
      currency: "thb",
    });
    expect(parsed.period).toBe("MONTHLY");
    expect(parsed.year).toBe(2026);
    expect(parsed.walletId).toBe(VALID_UUID);
    expect(parsed.currency).toBe("THB");

    const cashFlow = analyticsCashFlowQuerySchema.parse({
      period: "YEARLY",
      startDate: "2024-01-01",
      endDate: "2026-12-31",
    });
    expect(cashFlow.period).toBe("YEARLY");
  });

  it("rejects date ranges where endDate is earlier than startDate", () => {
    const result = analyticsOverviewQuerySchema.safeParse({
      startDate: "2026-12-31",
      endDate: "2026-12-01",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["endDate"]);
    }
  });

  it("rejects invalid period, year, UUID, and limit values", () => {
    expect(
      analyticsIncomeExpenseQuerySchema.safeParse({ period: "WEEKLY" }).success
    ).toBe(false);
    expect(
      analyticsIncomeExpenseQuerySchema.safeParse({ year: "1999" }).success
    ).toBe(false);
    expect(
      analyticsCategoryBreakdownQuerySchema.safeParse({
        walletId: "not-a-uuid",
      }).success
    ).toBe(false);
    expect(
      analyticsTrendsQuerySchema.safeParse({ limit: "25" }).success
    ).toBe(false);
  });

  it("applies defaults and validates export reportType", () => {
    const defaultExport = analyticsExportQuerySchema.parse({});
    expect(defaultExport.reportType).toBe("transactions");

    const summaryExport = analyticsExportQuerySchema.parse({
      reportType: "summary",
      period: "MONTHLY",
      year: "2026",
    });
    expect(summaryExport.reportType).toBe("summary");

    expect(
      analyticsExportQuerySchema.safeParse({ reportType: "pdf" }).success
    ).toBe(false);
  });
});
