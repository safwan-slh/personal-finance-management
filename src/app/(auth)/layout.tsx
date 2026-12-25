import Link from "next/link";
import { redirect } from "next/navigation";
import { Wallet } from "lucide-react";
import { resolveCurrentUser } from "@/server/auth/session";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await resolveCurrentUser().catch(() => null);
  if (user && user.status === "ACTIVE") {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground">
              Personal Finance
            </span>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
