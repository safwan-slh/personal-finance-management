import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SavingsGoalDetailView } from "@/features/savings/components/savings-goal-detail-view";
import { AppError } from "@/lib/api-error";
import { uuidSchema } from "@/lib/validations/common";
import { resolveCurrentUser } from "@/server/auth/session";
import { toBangkokDateKey } from "@/server/services/dashboard.service";
import { getSavingsGoalById } from "@/server/services/savings.service";
import { listWallets } from "@/server/services/wallet.service";

export const metadata: Metadata = {
  title: "รายละเอียดเป้าหมายการออม",
};

interface SavingsGoalDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function SavingsGoalDetailPage({
  params,
}: SavingsGoalDetailPageProps) {
  const user = await resolveCurrentUser();
  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  let goal;
  let wallets;
  try {
    [goal, wallets] = await Promise.all([
      getSavingsGoalById(user.id, parsedId.data),
      listWallets(user.id, { includeInactive: false }),
    ]);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <SavingsGoalDetailView
      initialGoal={goal}
      wallets={wallets}
      defaultDate={toBangkokDateKey(new Date())}
    />
  );
}
