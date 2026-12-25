import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "รายงานและวิเคราะห์",
};

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="รายงานและวิเคราะห์การเงิน"
        description="วิเคราะห์กระแสเงินสด สัดส่วนรายจ่าย และแนวโน้มทางการเงินของคุณ"
      />
      <EmptyState
        icon={BarChart3}
        title="ยังไม่มีข้อมูลสำหรับวิเคราะห์"
        description="กราฟและรายงานวิเคราะห์การเงินด้วย Recharts จะเปิดใช้งานใน Phase 8"
      />
    </div>
  );
}
