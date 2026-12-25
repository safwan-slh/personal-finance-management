import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PieChart,
  PiggyBank,
  Settings,
  ShieldCheck,
  Tags,
  Wallet,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "แดชบอร์ด", icon: LayoutDashboard },
  { href: "/transactions", label: "รายการธุรกรรม", icon: ArrowLeftRight },
  { href: "/wallets", label: "กระเป๋าเงิน", icon: Wallet },
  { href: "/categories", label: "หมวดหมู่", icon: Tags },
  { href: "/budgets", label: "งบประมาณ", icon: PieChart },
  { href: "/savings", label: "เป้าหมายการออม", icon: PiggyBank },
  { href: "/analytics", label: "รายงานและวิเคราะห์", icon: BarChart3 },
];

export const ACCOUNT_NAV_ITEMS: readonly NavItem[] = [
  { href: "/settings", label: "ตั้งค่าบัญชี", icon: Settings },
];

export const ADMIN_NAV_ITEM: NavItem = {
  href: "/admin",
  label: "ผู้ดูแลระบบ",
  icon: ShieldCheck,
};

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "แดชบอร์ด",
  transactions: "รายการธุรกรรม",
  wallets: "กระเป๋าเงิน",
  categories: "หมวดหมู่",
  budgets: "งบประมาณ",
  savings: "เป้าหมายการออม",
  analytics: "รายงานและวิเคราะห์",
  settings: "ตั้งค่าบัญชี",
  admin: "ผู้ดูแลระบบ",
};

export interface BreadcrumbItem {
  href: string;
  label: string;
  isCurrent: boolean;
}

export function getBreadcrumbItems(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) {
    return [{ href: "/dashboard", label: "แดชบอร์ด", isCurrent: true }];
  }

  return segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    const label = ROUTE_LABELS[segment] ?? segment;
    return {
      href,
      label,
      isCurrent: index === segments.length - 1,
    };
  });
}

export function getUserInitials(name?: string | null, email?: string): string {
  const source = name?.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
