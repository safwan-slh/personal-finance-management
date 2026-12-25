import { describe, expect, it } from "vitest";
import {
  currencyCodeSchema,
  isoDateSchema,
  nonNegativeAmountSchema,
  paginationQuerySchema,
  positiveAmountSchema,
  uuidSchema,
} from "@/lib/validations/common";

describe("Common Zod Validations", () => {
  it("validates UUIDs", () => {
    expect(
      uuidSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success
    ).toBe(true);
    expect(uuidSchema.safeParse("invalid-id").success).toBe(false);
  });

  it("validates positive and non-negative decimal strings", () => {
    expect(positiveAmountSchema.safeParse("1500.50").success).toBe(true);
    expect(positiveAmountSchema.safeParse("0").success).toBe(false);
    expect(positiveAmountSchema.safeParse("-10").success).toBe(false);
    expect(positiveAmountSchema.safeParse("10.12345").success).toBe(false);

    expect(nonNegativeAmountSchema.safeParse("0").success).toBe(true);
    expect(nonNegativeAmountSchema.safeParse("-1").success).toBe(false);
  });

  it("normalizes and validates currency codes", () => {
    const parsed = currencyCodeSchema.parse("thb");
    expect(parsed).toBe("THB");
    expect(currencyCodeSchema.safeParse("THBA").success).toBe(false);
  });

  it("validates ISO date strings and pagination query", () => {
    expect(isoDateSchema.safeParse("2026-12-25T10:00:00.000Z").success).toBe(
      true
    );
    expect(isoDateSchema.safeParse("not-a-date").success).toBe(false);

    expect(paginationQuerySchema.parse({ page: "2", limit: "50" })).toEqual({
      page: 2,
      limit: 50,
    });
  });
});
