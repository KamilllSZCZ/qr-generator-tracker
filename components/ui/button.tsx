import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "icon";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function buttonClassName({
  className,
  variant = "primary",
  size = "md"
}: {
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return cn(
    "focus-ring inline-flex items-center justify-center gap-2 rounded-lg font-medium transition duration-200 disabled:pointer-events-none disabled:opacity-50",
    "active:translate-y-px",
    {
      "bg-primary text-primary-foreground shadow-glow hover:bg-teal-300": variant === "primary",
      "border border-border bg-white/5 text-foreground hover:bg-white/10": variant === "secondary",
      "text-muted-foreground hover:bg-white/[0.08] hover:text-foreground": variant === "ghost",
      "bg-danger text-white hover:bg-red-400": variant === "danger",
      "border border-border bg-transparent text-foreground hover:border-primary/60 hover:bg-primary/[0.08]":
        variant === "outline",
      "h-8 px-3 text-sm": size === "sm",
      "h-10 px-4 text-sm": size === "md",
      "h-11 px-5 text-base": size === "lg",
      "h-10 w-10 p-0": size === "icon"
    },
    className
  );
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ className, variant, size })}
      {...props}
    />
  );
}
