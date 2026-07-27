import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

type BadgeTone = "neutral" | "success" | "danger" | "accent";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-subtle text-muted",
  success: "bg-success-subtle text-success",
  danger: "bg-danger-subtle text-danger",
  accent: "bg-accent-subtle text-accent",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-bold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
