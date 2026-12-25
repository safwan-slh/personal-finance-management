import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "กระเป๋าเงิน",
};

export default function WalletsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="กระเป๋าเงิน"
        description="จัดการเงินสด บัญชีธนาคาร อีวอลเล็ต และบัตรเครดิตของคุณ"
      />
      <EmptyState
        icon={Wallet}
        title="ยังไม่มีกระเป๋าเงิน"
        description="โมดูลจัดการกระเป๋าเงินและคำนวณยอดคงเหลือจะเปิดใช้งานใน Phase 4"
      />
    </div>
  );
}
