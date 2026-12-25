import type { Metadata } from "next";
import { WalletDetailView } from "@/features/wallets/components/WalletDetailView";

export const metadata: Metadata = {
  title: "รายละเอียดกระเป๋าเงิน",
};

interface WalletDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function WalletDetailPage({
  params,
}: WalletDetailPageProps) {
  const { id } = await params;
  return <WalletDetailView walletId={id} />;
}
