import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { resolveCurrentUser } from "@/server/auth/session";
import { SignOutButton } from "@/features/auth/components/SignOutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await resolveCurrentUser();

  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 font-bold text-primary">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              Admin Console
            </span>
            <Link
              href="/dashboard"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              กลับสู่หน้าผู้ใช้งาน
            </Link>
          </div>
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
