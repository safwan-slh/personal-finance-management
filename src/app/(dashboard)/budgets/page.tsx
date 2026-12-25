import type { Metadata } from "next";
import { PieChart } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "งบประมาณ",
};

export default function BudgetsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="งบประมาณ"
        description="ตั้งวงเงินการใช้จ่ายรายเดือนและติดตามการแจ้งเตือนเมื่อใกล้เกินงบ"
      />
      <EmptyState
        icon={PieChart}
        title="ยังไม่มีงบประมาณ"
        description="โมดูลตั้งงบประมาณและแจ้งเตือนสัดส่วนการใช้จ่ายจะเปิดใช้งานใน Phase 7"
      />
    </div>
  );
}
