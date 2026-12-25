import type { Metadata } from "next";
import { WalletOverview } from "@/features/wallets/components/WalletOverview";

export const metadata: Metadata = {
  title: "กระเป๋าเงิน",
};

export default function WalletsPage() {
  return <WalletOverview />;
}
