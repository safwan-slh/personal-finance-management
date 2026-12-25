import Link from "next/link";
import { resolveCurrentUser } from "@/server/auth/session";

export default async function HomePage() {
  const user = await resolveCurrentUser().catch(() => null);
  const isAuthenticated = Boolean(user && user.status === "ACTIVE");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-2xl space-y-6 rounded-xl border border-border bg-surface p-8 shadow-xs sm:p-10">
        <span className="inline-flex items-center rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary">
          Personal Finance Management SaaS
        </span>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            บริหารการเงินส่วนบุคคลอย่างเป็นระบบ
          </h1>
          <p className="text-base text-muted-foreground">
            ติดตามรายรับ-รายจ่าย จัดการกระเป๋าเงินหลายบัญชี วางแผนงบประมาณ
            และเป้าหมายการออมในที่เดียว
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              เข้าสู่แดชบอร์ด
            </Link>
          ) : (
            <>
              <Link
                href="/sign-up"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                เริ่มต้นใช้งานฟรี
              </Link>
              <Link
                href="/sign-in"
                className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-5 text-sm font-medium text-foreground hover:bg-surface-secondary"
              >
                เข้าสู่ระบบ
              </Link>
            </>
          )}
        </div>

        <div className="grid gap-3 pt-2 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-surface-secondary p-4">
            <p className="text-xs text-muted-foreground">รายรับ</p>
            <p className="mt-1 text-lg font-semibold text-income tabular-nums">
              +฿45,000.00
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface-secondary p-4">
            <p className="text-xs text-muted-foreground">รายจ่าย</p>
            <p className="mt-1 text-lg font-semibold text-expense tabular-nums">
              -฿18,250.00
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface-secondary p-4">
            <p className="text-xs text-muted-foreground">โอนระหว่างบัญชี</p>
            <p className="mt-1 text-lg font-semibold text-transfer tabular-nums">
              ฿10,000.00
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
