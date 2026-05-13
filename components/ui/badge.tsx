import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs font-medium",
        {
          "border-white/[0.12] bg-white/[0.06] text-muted-foreground": tone === "neutral",
          "border-teal-300/20 bg-teal-300/10 text-teal-200": tone === "success",
          "border-amber-300/24 bg-amber-300/10 text-amber-200": tone === "warning",
          "border-red-300/24 bg-red-300/10 text-red-200": tone === "danger",
          "border-violet-300/24 bg-violet-300/10 text-violet-200": tone === "accent"
        },
        className
      )}
      {...props}
    />
  );
}
