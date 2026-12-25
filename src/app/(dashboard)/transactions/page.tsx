import type { Metadata } from "next";
import { ArrowLeftRight } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "รายการธุรกรรม",
};

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="รายการธุรกรรม"
        description="บันทึกรายรับ รายจ่าย และการโอนเงินระหว่างกระเป๋าเงิน"
      />
      <EmptyState
        icon={ArrowLeftRight}
        title="ยังไม่มีรายการธุรกรรม"
        description="โมดูลบันทึกรายรับ-รายจ่าย การกรอง และการโอนเงินจะเปิดใช้งานใน Phase 5"
      />
    </div>
  );
}
