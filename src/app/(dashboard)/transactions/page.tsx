import type { Metadata } from "next";
import { TransactionsWorkspace } from "@/features/transactions/components/TransactionsWorkspace";

export const metadata: Metadata = {
  title: "รายการธุรกรรม",
};

export default function TransactionsPage() {
  return <TransactionsWorkspace />;
}
