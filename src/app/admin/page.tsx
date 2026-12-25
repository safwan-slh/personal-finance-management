import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "ผู้ดูแลระบบ",
};

export default function AdminPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Dashboard</CardTitle>
        <CardDescription>
          พื้นที่สำหรับผู้ดูแลระบบ (ตรวจสอบสิทธิ์ระดับ ADMIN ฝั่ง Server แล้ว)
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        โมดูลจัดการผู้ใช้งาน แพ็กเกจ และ Audit Logs จะพัฒนาต่อใน Phase 10
      </CardContent>
    </Card>
  );
}
