import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Settings } from "lucide-react";
import { resolveCurrentUser } from "@/server/auth/session";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "แดชบอร์ด",
};

export default async function DashboardPage() {
  const user = await resolveCurrentUser();
  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            สวัสดี, {user.name || user.email}
          </h1>
          <p className="text-sm text-muted-foreground">
            ยินดีต้อนรับสู่ระบบบริหารจัดการการเงินส่วนบุคคล
          </p>
        </div>

        <Link
          href="/settings"
          className="inline-flex items-center gap-2 self-start rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-secondary"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          จัดการบัญชีและการตั้งค่า
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>ภาพรวมทางการเงิน</CardTitle>
          <CardDescription>
            โมดูลกระเป๋าเงิน รายรับ-รายจ่าย และแดชบอร์ดจะพร้อมใช้งานใน Phase ถัดไป
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-surface-secondary p-4">
              <dt className="text-muted-foreground">อีเมลบัญชี</dt>
              <dd className="mt-1 font-medium text-foreground">{user.email}</dd>
            </div>
            <div className="rounded-lg border border-border bg-surface-secondary p-4">
              <dt className="text-muted-foreground">สิทธิ์การใช้งาน</dt>
              <dd className="mt-1 font-medium text-foreground">{user.role}</dd>
            </div>
            <div className="rounded-lg border border-border bg-surface-secondary p-4">
              <dt className="text-muted-foreground">สถานะบัญชี</dt>
              <dd className="mt-1 font-medium text-income">{user.status}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
