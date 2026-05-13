"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { QrCode } from "lucide-react";
import { navItems } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";

export function Sidebar({ appName }: { appName: string }) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-border/70 bg-background/70 p-4 backdrop-blur-xl lg:block">
      <div className="flex h-full flex-col">
        <Link href="/dashboard" className="focus-ring flex items-center gap-3 rounded-lg px-2 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow">
            <QrCode className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{appName}</p>
            <p className="text-xs text-muted-foreground">Single-admin QR system</p>
          </div>
        </Link>

        <nav className="mt-8 grid gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "focus-ring flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition",
                  "hover:bg-white/[0.07] hover:text-foreground",
                  active && "bg-white/[0.09] text-foreground shadow-inner"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-lg border border-border bg-white/[0.04] p-4">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Redirect engine</p>
          <p className="mt-2 text-sm leading-6 text-foreground">
            Dynamiczne kody możesz zmieniać bez ponownego drukowania materiałów.
          </p>
        </div>
      </div>
    </aside>
  );
}
