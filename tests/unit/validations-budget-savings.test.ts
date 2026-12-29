import { describe, expect, it } from "vitest";
import {
  createBudgetSchema,
  updateBudgetSchema,
} from "@/lib/validations/budget";
import {
  createSavingsContributionSchema,
  createSavingsGoalSchema,
  updateSavingsGoalSchema,
} from "@/lib/validations/savings";

const CAT_1 = "11111111-1111-4111-8111-111111111111";
const WALLET_1 = "22222222-2222-4222-8222-222222222222";

describe("Budget Validations", () => {
  it("validates createBudgetSchema and deduplicates categoryIds", () => {
    const parsed = createBudgetSchema.parse({
      name: "งบอาหารประจำเดือน",
      amount: "5000.00",
      period: "MONTHLY",
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      categoryIds: [CAT_1, CAT_1],
      alertThreshold: 80,
    });

    expect(parsed.categoryIds).toEqual([CAT_1]);
    expect(parsed.alertThreshold).toBe(80);
    expect(parsed.isActive).toBe(true);
  });

  it("rejects endDate earlier than startDate and out-of-range alertThreshold", () => {
    expect(
      createBudgetSchema.safeParse({
        name: "งบผิดช่วงเวลา",
        amount: "1000.00",
        startDate: "2026-12-31",
        endDate: "2026-12-01",
      }).success
    ).toBe(false);

    expect(
      createBudgetSchema.safeParse({
        name: "งบเกณฑ์ผิด",
        amount: "1000.00",
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        alertThreshold: 120,
      }).success
    ).toBe(false);
  });

  it("rejects empty updateBudgetSchema", () => {
    expect(updateBudgetSchema.safeParse({}).success).toBe(false);
  });
});

describe("Savings Goals & Contributions Validations", () => {
  it("validates createSavingsGoalSchema and normalizes optional empty strings to null", () => {
    const parsed = createSavingsGoalSchema.parse({
      name: "กองทุนฉุกเฉิน",
      targetAmount: "100000.00",
      targetDate: "",
      description: "",
    });

    expect(parsed.currency).toBe("THB");
    expect(parsed.targetDate).toBeNull();
    expect(parsed.description).toBeNull();
  });

  it("rejects zero or negative targetAmount and empty updateSavingsGoalSchema", () => {
    expect(
      createSavingsGoalSchema.safeParse({
        name: "ทดสอบ",
        targetAmount: "0",
      }).success
    ).toBe(false);

    expect(updateSavingsGoalSchema.safeParse({}).success).toBe(false);
  });

  it("validates createSavingsContributionSchema defaults to CONTRIBUTION", () => {
    const parsed = createSavingsContributionSchema.parse({
      walletId: WALLET_1,
      amount: "1500.50",
      movementDate: "2026-12-29T12:00:00+07:00",
      note: "ออมรายเดือน",
    });

    expect(parsed.type).toBe("CONTRIBUTION");
    expect(parsed.amount).toBe("1500.50");
  });
});
