import { describe, expect, it } from "vitest";
import {
  createCategorySchema,
  listCategoriesQuerySchema,
  updateCategorySchema,
} from "@/lib/validations/category";

describe("Category validation schemas", () => {
  it("accepts valid INCOME and EXPENSE categories", () => {
    const income = createCategorySchema.parse({
      name: "  ฟรีแลนซ์  ",
      type: "INCOME",
      icon: "sparkles",
      color: "#16A34A",
    });

    expect(income.name).toBe("ฟรีแลนซ์");
    expect(income.type).toBe("INCOME");

    const expense = createCategorySchema.parse({
      name: "กาแฟ",
      type: "EXPENSE",
    });
    expect(expense.type).toBe("EXPENSE");
  });

  it("rejects invalid category type and injected isSystem flag", () => {
    expect(() =>
      createCategorySchema.parse({
        name: "Invalid",
        type: "TRANSFER",
      })
    ).toThrow();

    expect(() =>
      createCategorySchema.parse({
        name: "Spoofed System",
        type: "EXPENSE",
        isSystem: true,
      })
    ).toThrow();
  });

  it("rejects empty updateCategory payload", () => {
    expect(() => updateCategorySchema.parse({})).toThrow();

    const parsed = updateCategorySchema.parse({
      name: "อาหารกลางวัน",
      color: "#DC2626",
    });
    expect(parsed.name).toBe("อาหารกลางวัน");
    expect(parsed.color).toBe("#DC2626");
  });

  it("parses listCategoriesQuerySchema defaults and filters", () => {
    const defaults = listCategoriesQuerySchema.parse({});
    expect(defaults.includeInactive).toBe(false);
    expect(defaults.type).toBeUndefined();

    const filtered = listCategoriesQuerySchema.parse({
      type: "INCOME",
      includeInactive: "true",
      search: "เงิน",
    });
    expect(filtered.type).toBe("INCOME");
    expect(filtered.includeInactive).toBe(true);
    expect(filtered.search).toBe("เงิน");
  });
});
