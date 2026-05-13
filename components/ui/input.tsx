import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "focus-ring h-10 w-full rounded-lg border border-input bg-white/[0.04] px-3 text-sm text-foreground placeholder:text-muted-foreground transition",
        "hover:border-white/20 focus:border-primary/60",
        className
      )}
      {...props}
    />
  )
);

Input.displayName = "Input";
