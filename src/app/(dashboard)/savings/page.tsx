import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SavingsWorkspace } from "@/features/savings/components/savings-workspace";
import { resolveCurrentUser } from "@/server/auth/session";
import { toBangkokDateKey } from "@/server/services/dashboard.service";
import { listSavingsGoals } from "@/server/services/savings.service";
import { listWallets } from "@/server/services/wallet.service";

export const metadata: Metadata = {
  title: "เป้าหมายการออม",
};

export default async function SavingsPage() {
  const user = await resolveCurrentUser();
  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  const defaultDate = toBangkokDateKey(new Date());

  const [goals, wallets] = await Promise.all([
    listSavingsGoals(user.id, { includeCancelled: true, search: undefined }),
    listWallets(user.id, { includeInactive: false }),
  ]);

  return (
    <SavingsWorkspace
      initialGoals={goals}
      wallets={wallets}
      defaultDate={defaultDate}
    />
  );
}
