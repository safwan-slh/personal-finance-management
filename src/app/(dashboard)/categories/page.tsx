import type { Metadata } from "next";
import { Tags } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "หมวดหมู่",
};

export default function CategoriesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="หมวดหมู่รายรับ-รายจ่าย"
        description="จัดการหมวดหมู่ระบบและหมวดหมู่ที่กำหนดเองสำหรับจัดกลุ่มธุรกรรม"
      />
      <EmptyState
        icon={Tags}
        title="กำลังเตรียมรายการหมวดหมู่"
        description="โมดูลจัดการหมวดหมู่ (รวมหมวดหมู่เริ่มต้นภาษาไทย 17 รายการ) จะเปิดใช้งานใน Phase 4"
      />
    </div>
  );
}
