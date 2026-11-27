import * as React from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

import { cn } from "@/lib/utils";

type AuthAlertProps = {
  tone?: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
};

const toneStyles = {
  error: "border-error/25 bg-error/10 text-error",
  success: "border-success/25 bg-success/10 text-success",
  info: "border-border bg-surface-secondary/60 text-muted-foreground",
} as const;

export function AuthAlert({ tone = "error", children, className }: AuthAlertProps) {
  const Icon = tone === "success" ? CircleCheck : CircleAlert;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-sm leading-relaxed",
        toneStyles[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
