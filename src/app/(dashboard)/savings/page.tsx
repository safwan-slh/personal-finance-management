import type { Metadata } from "next";
import { PiggyBank } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "เป้าหมายการออม",
};

export default function SavingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="เป้าหมายการออม"
        description="วางแผนเป้าหมายเงินออมและติดตามยอดสมทบจากกระเป๋าเงินของคุณ"
      />
      <EmptyState
        icon={PiggyBank}
        title="ยังไม่มีเป้าหมายการออม"
        description="โมดูลเป้าหมายการออมและการบันทึกเงินสมทบจะเปิดใช้งานใน Phase 7"
      />
    </div>
  );
}
