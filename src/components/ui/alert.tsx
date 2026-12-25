import * as React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "destructive" | "success";
}

export function Alert({
  className,
  variant = "default",
  children,
  ...props
}: AlertProps) {
  const Icon =
    variant === "destructive"
      ? AlertCircle
      : variant === "success"
        ? CheckCircle2
        : Info;

  return (
    <div
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border p-3.5 text-sm",
        variant === "destructive" &&
          "border-expense/30 bg-expense-bg text-expense",
        variant === "success" &&
          "border-income/30 bg-income-bg text-income",
        variant === "default" &&
          "border-border bg-surface-secondary text-foreground",
        className
      )}
      {...props}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="flex-1 leading-relaxed">{children}</div>
    </div>
  );
}
