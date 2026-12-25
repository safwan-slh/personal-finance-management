import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, Settings, ShieldCheck, Wallet } from "lucide-react";
import { resolveCurrentUser } from "@/server/auth/session";
import { SignOutButton } from "@/features/auth/components/SignOutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await resolveCurrentUser();

  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 font-bold text-foreground"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline">Personal Finance</span>
            </Link>

            <nav aria-label="เมนูหลัก" className="flex items-center gap-1">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-secondary hover:text-foreground"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                แดชบอร์ด
              </Link>
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-secondary hover:text-foreground"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                ตั้งค่า
              </Link>
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-primary-light"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  ผู้ดูแลระบบ
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground md:inline">
              {user.name || user.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
