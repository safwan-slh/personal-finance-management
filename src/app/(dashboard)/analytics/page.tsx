import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AnalyticsWorkspace } from "@/features/analytics/components/analytics-workspace";
import { prisma } from "@/lib/prisma";
import {
  analyticsCashFlowQuerySchema,
  analyticsCategoryBreakdownQuerySchema,
  analyticsIncomeExpenseQuerySchema,
  analyticsOverviewQuerySchema,
  analyticsTrendsQuerySchema,
} from "@/lib/validations/analytics";
import { resolveCurrentUser } from "@/server/auth/session";
import {
  getAnalyticsCashFlow,
  getAnalyticsOverview,
  getAnalyticsTrends,
  getExpensesByCategory,
  getIncomeByCategory,
  getIncomeExpenseComparison,
} from "@/server/services/analytics.service";
import { toBangkokDateKey } from "@/server/services/dashboard.service";

export const metadata: Metadata = {
  title: "รายงานและวิเคราะห์",
};

export default async function AnalyticsPage() {
  const user = await resolveCurrentUser();
  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  const anchorDateKey = toBangkokDateKey(new Date());

  const [
    overview,
    incomeExpense,
    expensesByCategory,
    incomeByCategory,
    cashFlow,
    trends,
    wallets,
    categories,
  ] = await Promise.all([
    getAnalyticsOverview(user.id, analyticsOverviewQuerySchema.parse({})),
    getIncomeExpenseComparison(
      user.id,
      analyticsIncomeExpenseQuerySchema.parse({})
    ),
    getExpensesByCategory(
      user.id,
      analyticsCategoryBreakdownQuerySchema.parse({})
    ),
    getIncomeByCategory(
      user.id,
      analyticsCategoryBreakdownQuerySchema.parse({})
    ),
    getAnalyticsCashFlow(user.id, analyticsCashFlowQuerySchema.parse({})),
    getAnalyticsTrends(user.id, analyticsTrendsQuerySchema.parse({})),
    prisma.wallet.findMany({
      where: { userId: user.id, isActive: true },
      select: { id: true, name: true, currency: true },
      orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    }),
    prisma.category.findMany({
      where: {
        isActive: true,
        OR: [{ isSystem: true, userId: null }, { userId: user.id }],
      },
      select: { id: true, name: true, type: true, color: true, icon: true },
      orderBy: [{ type: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <AnalyticsWorkspace
      anchorDateKey={anchorDateKey}
      initialData={{
        overview,
        incomeExpense,
        expensesByCategory,
        incomeByCategory,
        cashFlow,
        trends,
      }}
      wallets={wallets}
      categories={categories}
    />
  );
}
