import { formatCurrency, toDecimal } from "@/lib/decimal";
import { cn } from "@/lib/utils";

export interface WalletBalanceDisplayProps {
  amount: string;
  currency?: string;
  size?: "sm" | "md" | "lg" | "xl";
  tone?: "default" | "income" | "expense" | "transfer" | "auto";
  showSign?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<WalletBalanceDisplayProps["size"]>, string> = {
  sm: "text-sm font-medium",
  md: "text-base font-semibold",
  lg: "text-2xl font-bold tracking-tight",
  xl: "text-3xl font-bold tracking-tight",
};

export function WalletBalanceDisplay({
  amount,
  currency = "THB",
  size = "md",
  tone = "default",
  showSign = false,
  className,
}: WalletBalanceDisplayProps) {
  const dec = toDecimal(amount);
  const formatted = formatCurrency(dec.abs(), currency);
  const isNegative = dec.lt(0);
  const isPositive = dec.gt(0);

  let prefix = "";
  if (isNegative) {
    prefix = "-";
  } else if (showSign && isPositive) {
    prefix = "+";
  }

  let toneClass = "text-foreground";
  if (tone === "income") toneClass = "text-emerald-600 dark:text-emerald-400";
  else if (tone === "expense") toneClass = "text-destructive";
  else if (tone === "transfer") toneClass = "text-blue-600 dark:text-blue-400";
  else if (tone === "auto") {
    if (isNegative) toneClass = "text-destructive";
    else if (isPositive) toneClass = "text-foreground";
  }

  return (
    <span className={cn("tabular-nums", SIZE_CLASSES[size], toneClass, className)}>
      {prefix}
      {formatted}
    </span>
  );
}
