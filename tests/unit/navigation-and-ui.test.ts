import { describe, expect, it } from "vitest";
import {
  ACCOUNT_NAV_ITEMS,
  MAIN_NAV_ITEMS,
  getBreadcrumbItems,
  getUserInitials,
} from "@/constants/navigation";

describe("Navigation helpers", () => {
  it("contains all core dashboard routes", () => {
    const hrefs = MAIN_NAV_ITEMS.map((item) => item.href);
    expect(hrefs).toEqual([
      "/dashboard",
      "/transactions",
      "/wallets",
      "/categories",
      "/budgets",
      "/savings",
      "/analytics",
    ]);
    expect(ACCOUNT_NAV_ITEMS.map((item) => item.href)).toEqual(["/settings"]);
  });

  it("builds Thai breadcrumbs for single and nested paths", () => {
    expect(getBreadcrumbItems("/")).toEqual([
      { href: "/dashboard", label: "แดชบอร์ด", isCurrent: true },
    ]);

    expect(getBreadcrumbItems("/wallets")).toEqual([
      { href: "/wallets", label: "กระเป๋าเงิน", isCurrent: true },
    ]);

    expect(getBreadcrumbItems("/wallets/wallet-123")).toEqual([
      { href: "/wallets", label: "กระเป๋าเงิน", isCurrent: false },
      { href: "/wallets/wallet-123", label: "wallet-123", isCurrent: true },
    ]);
  });

  it("computes user initials safely from name or email", () => {
    expect(getUserInitials("Somchai Jaidee", "user@example.com")).toBe("SJ");
    expect(getUserInitials("สมชาย ใจดี", "user@example.com")).toBe("สใ");
    expect(getUserInitials("Alice", "alice@example.com")).toBe("AL");
    expect(getUserInitials(null, "test@example.com")).toBe("TE");
    expect(getUserInitials("", "")).toBe("U");
  });
});
