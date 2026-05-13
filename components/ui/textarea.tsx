import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "focus-ring min-h-28 w-full resize-y rounded-lg border border-input bg-white/[0.04] px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground transition",
        "hover:border-white/20 focus:border-primary/60",
        className
      )}
      {...props}
    />
  )
);

Textarea.displayName = "Textarea";
