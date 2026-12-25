import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Settings,
  Wallet,
} from "lucide-react";
import { resolveCurrentUser } from "@/server/auth/session";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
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
      <PageHeader
        title={`สวัสดี, ${user.name || user.email}`}
        description="ภาพรวมสถานะทางการเงินและกิจกรรมล่าสุดของคุณ"
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/settings">
              <Settings className="mr-2 size-4" aria-hidden="true" />
              ตั้งค่าบัญชี
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              ยอดเงินคงเหลือรวม
            </CardTitle>
            <Wallet className="size-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground tabular-nums">
              ฿0.00
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              ยังไม่มีกระเป๋าเงิน
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              รายรับเดือนนี้
            </CardTitle>
            <ArrowDownLeft className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              +฿0.00
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              เริ่มต้นบันทึกรายรับ
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              รายจ่ายเดือนนี้
            </CardTitle>
            <ArrowUpRight className="size-4 text-destructive" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-destructive tabular-nums">
              -฿0.00
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              เริ่มต้นบันทึกรายจ่าย
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              กระแสเงินสดสุทธิ
            </CardTitle>
            <ArrowLeftRight
              className="size-4 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground tabular-nums">
              ฿0.00
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              รายรับหักรายจ่ายประจำเดือน
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>รายการธุรกรรมล่าสุด</CardTitle>
          <CardDescription>
            ข้อมูลสรุปและกราฟจะเชื่อมต่อกับกระเป๋าเงินและธุรกรรมจริงใน Phase 4–6
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={ArrowLeftRight}
            title="ยังไม่มีรายการธุรกรรม"
            description="สร้างกระเป๋าเงินแรกของคุณและเริ่มบันทึกรายรับ-รายจ่ายเพื่อดูภาพรวมทางการเงินที่นี่"
            actionLabel="ไปยังหน้ากระเป๋าเงิน"
            actionHref="/wallets"
          />
        </CardContent>
      </Card>
    </div>
  );
}
