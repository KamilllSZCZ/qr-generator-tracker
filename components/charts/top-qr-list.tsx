import Link from "next/link";
import { QrCodeWithRelations } from "@/lib/types";

export function TopQrList({
  qrs
}: {
  qrs: Array<QrCodeWithRelations & { scan_count: number; unique_scan_count: number }>;
}) {
  const max = Math.max(1, ...qrs.map((qr) => qr.scan_count));

  return (
    <div className="space-y-4">
      {qrs.map((qr) => (
        <Link key={qr.id} className="block rounded-lg border border-border bg-white/[0.035] p-3 transition hover:bg-white/[0.07]" href={`/qr-codes/${qr.id}`}>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{qr.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{qr.unique_scan_count} unikalne</p>
            </div>
            <span className="text-sm font-semibold">{qr.scan_count}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-primary" style={{ width: `${(qr.scan_count / max) * 100}%` }} />
          </div>
        </Link>
      ))}
      {!qrs.length ? <p className="text-sm text-muted-foreground">Jeszcze brak skanów.</p> : null}
    </div>
  );
}
