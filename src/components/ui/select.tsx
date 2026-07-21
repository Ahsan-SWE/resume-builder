import type { SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        "min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground shadow-sm",
        "hover:border-muted focus:border-accent focus:outline-none",
        "disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-muted",
        "aria-invalid:border-danger aria-invalid:bg-danger-subtle",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
