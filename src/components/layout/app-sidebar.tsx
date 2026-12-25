"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wallet } from "lucide-react";
import type { UserRole } from "@prisma/client";
import {
  ACCOUNT_NAV_ITEMS,
  ADMIN_NAV_ITEM,
  MAIN_NAV_ITEMS,
  type NavItem,
} from "@/constants/navigation";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface SidebarNavLinksProps {
  role: UserRole;
  onNavigate?: () => void;
}

function isRouteActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinkItem({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export function SidebarNavLinks({ role, onNavigate }: SidebarNavLinksProps) {
  const pathname = usePathname();

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-4">
      <nav aria-label="เมนูการเงินหลัก" className="space-y-1">
        {MAIN_NAV_ITEMS.map((item) => (
          <NavLinkItem
            key={item.href}
            item={item}
            active={isRouteActive(pathname, item.href)}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <Separator />

      <nav aria-label="เมนูบัญชี" className="space-y-1">
        {ACCOUNT_NAV_ITEMS.map((item) => (
          <NavLinkItem
            key={item.href}
            item={item}
            active={isRouteActive(pathname, item.href)}
            onNavigate={onNavigate}
          />
        ))}
        {role === "ADMIN" && (
          <NavLinkItem
            item={ADMIN_NAV_ITEM}
            active={isRouteActive(pathname, ADMIN_NAV_ITEM.href)}
            onNavigate={onNavigate}
          />
        )}
      </nav>
    </div>
  );
}

export function AppSidebar({ role }: { role: UserRole }) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2.5 font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Wallet className="size-4" aria-hidden="true" />
          </span>
          <span className="text-base tracking-tight">Personal Finance</span>
        </Link>
      </div>
      <SidebarNavLinks role={role} />
    </aside>
  );
}
