import { redirect } from "next/navigation";
import { resolveCurrentUser } from "@/server/auth/session";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";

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
    <div className="flex min-h-screen bg-background">
      <AppSidebar role={user.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          user={{
            name: user.name,
            email: user.email,
            role: user.role,
          }}
        />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
