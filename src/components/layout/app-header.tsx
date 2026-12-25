import type { UserRole } from "@prisma/client";
import { AppBreadcrumb } from "@/components/layout/app-breadcrumb";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";

export interface AppHeaderProps {
  user: {
    name?: string | null;
    email: string;
    role: UserRole;
  };
}

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <MobileNav role={user.role} />
        <AppBreadcrumb />
      </div>

      <div className="flex items-center gap-1.5">
        <ThemeToggle />
        <UserMenu name={user.name} email={user.email} role={user.role} />
      </div>
    </header>
  );
}
