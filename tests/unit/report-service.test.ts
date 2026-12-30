import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError, ErrorCodes } from "@/lib/api-error";

const walletFindUniqueMock = vi.fn();
const categoryFindUniqueMock = vi.fn();
const categoryFindManyMock = vi.fn();
const userPreferenceFindUniqueMock = vi.fn();
const transactionGroupByMock = vi.fn();
const transactionFindManyMock = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    wallet: {
      findUnique: (...args: unknown[]) => walletFindUniqueMock(...args),
    },
    category: {
      findUnique: (...args: unknown[]) => categoryFindUniqueMock(...args),
      findMany: (...args: unknown[]) => categoryFindManyMock(...args),
    },
    userPreference: {
      findUnique: (...args: unknown[]) => userPreferenceFindUniqueMock(...args),
    },
    transaction: {
      groupBy: (...args: unknown[]) => transactionGroupByMock(...args),
      findMany: (...args: unknown[]) => transactionFindManyMock(...args),
    },
  },
}));

import { analyticsExportQuerySchema } from "@/lib/validations/analytics";
import {
  buildCsvDocument,
  escapeCsvCell,
  exportAnalyticsCsv,
} from "@/server/services/report.service";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const WALLET_1 = "33333333-3333-4333-8333-333333333333";

describe("Report CSV Export Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    userPreferenceFindUniqueMock.mockResolvedValue({
      currency: "THB",
      timezone: "Asia/Bangkok",
    });
  });

  it("escapes commas, quotes, newlines, and neutralizes CSV formula injection", () => {
    expect(escapeCsvCell('ค่าอาหาร, "มื้อเย็น"')).toBe('"ค่าอาหาร, ""มื้อเย็น"""');
    expect(escapeCsvCell("=SUM(A1:A10)")).toBe("'=SUM(A1:A10)");
    expect(escapeCsvCell("+1+2")).toBe("'+1+2");
    expect(escapeCsvCell("-100")).toBe("'-100");
    expect(escapeCsvCell("@cmd")).toBe("'@cmd");

    const doc = buildCsvDocument(["คอลัมน์"], [["ค่าปกติ"]]);
    expect(doc.startsWith("\uFEFF")).toBe(true);
    expect(doc).toContain("คอลัมน์\r\nค่าปกติ\r\n");
  });

  it("exports user-scoped transactions CSV matching active filters", async () => {
    transactionFindManyMock.mockResolvedValue([
      {
        transactionDate: new Date("2026-12-15T04:00:00.000Z"),
        type: "EXPENSE",
        amount: "250.50",
        description: "ข้าวกลางวัน",
        note: "=HYPERLINK()",
        wallet: { name: "เงินสด", currency: "THB" },
        category: { name: "อาหาร" },
      },
    ]);

    const result = await exportAnalyticsCsv(
      USER_A,
      analyticsExportQuerySchema.parse({
        reportType: "transactions",
        startDate: "2026-12-01",
        endDate: "2026-12-31",
      })
    );

    expect(result.filename).toBe(
      "analytics-transactions_2026-12-01_2026-12-31.csv"
    );
    expect(result.rowCount).toBe(1);
    expect(result.csvContent).toContain("2026-12-15,รายจ่าย,อาหาร,เงินสด,250.50,THB,ข้าวกลางวัน,'=HYPERLINK()");
    expect(transactionFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: USER_A,
          deletedAt: null,
        }),
      })
    );
  });

  it("exports summary CSV with totals row", async () => {
    transactionFindManyMock.mockResolvedValue([
      {
        type: "INCOME",
        amount: "10000.00",
        transactionDate: new Date("2026-12-05T05:00:00.000Z"),
      },
      {
        type: "EXPENSE",
        amount: "2500.00",
        transactionDate: new Date("2026-12-05T06:00:00.000Z"),
      },
    ]);

    const result = await exportAnalyticsCsv(
      USER_A,
      analyticsExportQuerySchema.parse({
        reportType: "summary",
        period: "MONTHLY",
        startDate: "2026-12-01",
        endDate: "2026-12-31",
      })
    );

    expect(result.filename).toBe("analytics-summary_2026-12-01_2026-12-31.csv");
    expect(result.csvContent).toContain("รวมทั้งหมด,10000.00,2500.00,7500.00,7500.00,THB");
  });

  it("blocks exporting CSV for another user's wallet (IDOR 404)", async () => {
    walletFindUniqueMock.mockResolvedValueOnce({
      id: WALLET_1,
      userId: USER_B,
      currency: "THB",
    });

    await expect(
      exportAnalyticsCsv(
        USER_A,
        analyticsExportQuerySchema.parse({
          reportType: "transactions",
          walletId: WALLET_1,
        })
      )
    ).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    } satisfies Partial<AppError>);
  });
});
