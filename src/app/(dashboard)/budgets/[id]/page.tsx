import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BudgetDetailView } from "@/features/budgets/components/budget-detail-view";
import { AppError } from "@/lib/api-error";
import { uuidSchema } from "@/lib/validations/common";
import { resolveCurrentUser } from "@/server/auth/session";
import { getBudgetSummary } from "@/server/services/budget.service";
import { listCategories } from "@/server/services/category.service";

export const metadata: Metadata = {
  title: "รายละเอียดงบประมาณ",
};

interface BudgetDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function BudgetDetailPage({
  params,
}: BudgetDetailPageProps) {
  const user = await resolveCurrentUser();
  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  let summary;
  let expenseCategories;
  try {
    [summary, expenseCategories] = await Promise.all([
      getBudgetSummary(user.id, parsedId.data),
      listCategories(user.id, { type: "EXPENSE", includeInactive: false }),
    ]);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <BudgetDetailView
      initialSummary={summary}
      expenseCategories={expenseCategories}
    />
  );
}
