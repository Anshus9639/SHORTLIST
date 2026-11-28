import * as React from "react";
import { cn } from "@/lib/utils";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  onValueChange?: (value: string) => void;
}

export function Select({ className, children, onValueChange, ...props }: SelectProps) {
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    onValueChange?.(value);
    props.onChange?.(event);
  };

  return (
    <select
      className={cn(
        "flex w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
        className
      )}
      {...props}
      onChange={handleChange}
    >
      {children}
    </select>
  );
}
