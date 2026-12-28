import { describe, expect, it } from "vitest";
import { getPresetDateRange } from "@/features/dashboard/types";
import {
  dashboardBudgetOverviewQuerySchema,
  dashboardCashFlowQuerySchema,
  dashboardExpenseBreakdownQuerySchema,
  dashboardRecentTransactionsQuerySchema,
  dashboardSavingsOverviewQuerySchema,
  dashboardSummaryQuerySchema,
} from "@/lib/validations/dashboard";

const VALID_WALLET_ID = "11111111-1111-4111-8111-111111111111";

describe("Dashboard Query Validations", () => {
  it("parses empty summary query and normalizes empty strings to undefined", () => {
    const parsed = dashboardSummaryQuerySchema.parse({
      startDate: "",
      endDate: "",
      walletId: "",
    });
    expect(parsed.startDate).toBeUndefined();
    expect(parsed.endDate).toBeUndefined();
    expect(parsed.walletId).toBeUndefined();
  });

  it("accepts valid date range and walletId", () => {
    const parsed = dashboardSummaryQuerySchema.parse({
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      walletId: VALID_WALLET_ID,
    });
    expect(parsed).toEqual({
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      walletId: VALID_WALLET_ID,
    });
  });

  it("rejects endDate earlier than startDate", () => {
    const result = dashboardSummaryQuerySchema.safeParse({
      startDate: "2026-12-31",
      endDate: "2026-12-01",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid walletId UUID", () => {
    const result = dashboardSummaryQuerySchema.safeParse({
      walletId: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("validates cash flow granularity enum", () => {
    expect(
      dashboardCashFlowQuerySchema.parse({ granularity: "month" }).granularity
    ).toBe("month");
    expect(
      dashboardCashFlowQuerySchema.safeParse({ granularity: "week" }).success
    ).toBe(false);
  });

  it("applies default limits and enforces max limit of 20", () => {
    expect(dashboardRecentTransactionsQuerySchema.parse({}).limit).toBe(5);
    expect(dashboardExpenseBreakdownQuerySchema.parse({}).limit).toBe(8);
    expect(dashboardBudgetOverviewQuerySchema.parse({}).limit).toBe(5);
    expect(dashboardSavingsOverviewQuerySchema.parse({}).limit).toBe(5);

    expect(
      dashboardRecentTransactionsQuerySchema.safeParse({ limit: 25 }).success
    ).toBe(false);
    expect(
      dashboardSavingsOverviewQuerySchema.safeParse({ limit: 0 }).success
    ).toBe(false);
  });
});

describe("Dashboard Date Presets (Asia/Bangkok)", () => {
  it("computes this_month, last_month, last_3_months, and this_year across year boundaries", () => {
    expect(getPresetDateRange("this_month", "2026-01-15")).toEqual({
      startDate: "2026-01-01",
      endDate: "2026-01-31",
    });

    expect(getPresetDateRange("last_month", "2026-01-15")).toEqual({
      startDate: "2025-12-01",
      endDate: "2025-12-31",
    });

    expect(getPresetDateRange("last_3_months", "2026-01-15")).toEqual({
      startDate: "2025-11-01",
      endDate: "2026-01-31",
    });

    expect(getPresetDateRange("this_year", "2026-01-15")).toEqual({
      startDate: "2026-01-01",
      endDate: "2026-12-31",
    });
  });
});
