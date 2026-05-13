import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "teal"
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: "teal" | "violet" | "amber" | "rose";
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-normal">{value}</p>
          {hint ? <p className="mt-2 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
        <div
          className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border", {
            "border-teal-300/20 bg-teal-300/10 text-teal-200": tone === "teal",
            "border-violet-300/20 bg-violet-300/10 text-violet-200": tone === "violet",
            "border-amber-300/20 bg-amber-300/10 text-amber-200": tone === "amber",
            "border-rose-300/20 bg-rose-300/10 text-rose-200": tone === "rose"
          })}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
