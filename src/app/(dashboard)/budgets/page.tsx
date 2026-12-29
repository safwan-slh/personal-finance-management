import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BudgetsWorkspace } from "@/features/budgets/components/budgets-workspace";
import { resolveCurrentUser } from "@/server/auth/session";
import { listBudgets } from "@/server/services/budget.service";
import { listCategories } from "@/server/services/category.service";
import { resolveBangkokDateRange } from "@/server/services/dashboard.service";

export const metadata: Metadata = {
  title: "งบประมาณ",
};

export default async function BudgetsPage() {
  const user = await resolveCurrentUser();
  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  const defaultRange = resolveBangkokDateRange();

  const [budgets, expenseCategories] = await Promise.all([
    listBudgets(user.id, { includeInactive: true, search: undefined }),
    listCategories(user.id, { type: "EXPENSE", includeInactive: false }),
  ]);

  return (
    <BudgetsWorkspace
      initialBudgets={budgets}
      expenseCategories={expenseCategories}
      defaultStartDate={defaultRange.startDate}
      defaultEndDate={defaultRange.endDate}
    />
  );
}
