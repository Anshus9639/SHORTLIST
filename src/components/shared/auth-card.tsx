import * as React from "react";

import { cn } from "@/lib/utils";

type AuthCardProps = {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

export function AuthCard({
  title,
  description,
  children,
  footer,
  className,
}: AuthCardProps) {
  return (
    <div className={cn("w-full max-w-md", className)}>
      <div className="rounded-2xl border border-border bg-surface/80 p-6 shadow-[0_1px_0_0_rgb(255_255_255/0.03)_inset,0_24px_60px_-32px_rgb(0_0_0/0.8)] sm:p-8">
        <div className="mb-7 space-y-2">
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        {children}
      </div>
      {footer ? (
        <div className="mt-6 text-center text-sm text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
