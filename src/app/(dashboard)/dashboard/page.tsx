import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardWorkspace } from "@/features/dashboard/components/dashboard-workspace";
import {
  dashboardBudgetOverviewQuerySchema,
  dashboardCashFlowQuerySchema,
  dashboardExpenseBreakdownQuerySchema,
  dashboardRecentTransactionsQuerySchema,
  dashboardSavingsOverviewQuerySchema,
  dashboardSummaryQuerySchema,
} from "@/lib/validations/dashboard";
import { resolveCurrentUser } from "@/server/auth/session";
import {
  getBudgetOverview,
  getDashboardCashFlow,
  getDashboardSummary,
  getExpenseBreakdown,
  getRecentTransactions,
  getSavingsOverview,
  toBangkokDateKey,
} from "@/server/services/dashboard.service";

export const metadata: Metadata = {
  title: "แดชบอร์ด",
};

export default async function DashboardPage() {
  const user = await resolveCurrentUser();
  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  const anchorDateKey = toBangkokDateKey(new Date());

  const [
    summary,
    cashFlow,
    recentTransactions,
    expenseBreakdown,
    budgetOverview,
    savingsOverview,
  ] = await Promise.all([
    getDashboardSummary(user.id, dashboardSummaryQuerySchema.parse({})),
    getDashboardCashFlow(user.id, dashboardCashFlowQuerySchema.parse({})),
    getRecentTransactions(
      user.id,
      dashboardRecentTransactionsQuerySchema.parse({ limit: 5 })
    ),
    getExpenseBreakdown(
      user.id,
      dashboardExpenseBreakdownQuerySchema.parse({ limit: 8 })
    ),
    getBudgetOverview(
      user.id,
      dashboardBudgetOverviewQuerySchema.parse({ limit: 5 })
    ),
    getSavingsOverview(
      user.id,
      dashboardSavingsOverviewQuerySchema.parse({ limit: 5 })
    ),
  ]);

  return (
    <DashboardWorkspace
      userDisplayName={user.name || user.email}
      anchorDateKey={anchorDateKey}
      initialData={{
        summary,
        cashFlow,
        recentTransactions,
        expenseBreakdown,
        budgetOverview,
        savingsOverview,
      }}
    />
  );
}
