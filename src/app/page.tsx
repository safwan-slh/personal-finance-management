import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { resolveCurrentUser } from "@/server/auth/session";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function HomePage() {
  const user = await resolveCurrentUser().catch(() => null);
  const isAuthenticated = Boolean(user && user.status === "ACTIVE");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-bold text-foreground"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Wallet className="size-4" aria-hidden="true" />
            </span>
            <span>Personal Finance</span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isAuthenticated ? (
              <Button asChild size="sm">
                <Link href="/dashboard">แดชบอร์ด</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/sign-in">เข้าสู่ระบบ</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/sign-up">สมัครสมาชิก</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          <Badge variant="secondary" className="bg-accent text-accent-foreground">
            Personal Finance Management SaaS
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            บริหารการเงินส่วนบุคคลอย่างเป็นระบบและโปร่งใส
          </h1>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground">
            ติดตามรายรับ-รายจ่าย จัดการกระเป๋าเงินหลายบัญชี วางแผนงบประมาณ
            และเป้าหมายการออมในแพลตฟอร์มเดียวที่ออกแบบเพื่อความแม่นยำทางการเงิน
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {isAuthenticated ? (
              <Button asChild size="lg">
                <Link href="/dashboard">เข้าสู่แดชบอร์ดของคุณ</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg">
                  <Link href="/sign-up">เริ่มต้นใช้งานฟรี</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/sign-in">เข้าสู่ระบบ</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                รายรับประจำเดือน
              </CardTitle>
              <ArrowDownLeft
                className="size-4 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +฿45,000.00
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                คำนวณด้วย Decimal แม่นยำทุกสตางค์
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                รายจ่ายประจำเดือน
              </CardTitle>
              <ArrowUpRight
                className="size-4 text-destructive"
                aria-hidden="true"
              />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-destructive tabular-nums">
                -฿18,250.00
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                ติดตามงบประมาณและแจ้งเตือนอัตโนมัติ
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                โอนระหว่างบัญชี
              </CardTitle>
              <ArrowLeftRight
                className="size-4 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                ฿10,000.00
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                แยกจากรายรับ-รายจ่ายอย่างชัดเจน
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
          <span>ข้อมูลทางการเงินแยกสิทธิ์ตามเจ้าของบัญชีและเข้ารหัสอย่างปลอดภัย</span>
        </div>
      </main>
    </div>
  );
}
