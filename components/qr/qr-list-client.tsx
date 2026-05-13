"use client";

import * as React from "react";
import Link from "next/link";
import { BarChart3, ExternalLink, MoreHorizontal, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/qr/copy-button";
import { BulkExportButton, ExportButtons } from "@/components/qr/export-buttons";
import { QrPreview } from "@/components/qr/qr-preview";
import { QrStatusBadge } from "@/components/qr/qr-status-badge";
import { qrTypeLabels, summarizePayload } from "@/lib/qr";
import type { QrCodeWithRelations } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function QrListClient({ qrs }: { qrs: QrCodeWithRelations[] }) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const selectedQrs = qrs.filter((qr) => selected.has(qr.id));
  const allSelected = qrs.length > 0 && selected.size === qrs.length;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(qrs.map((qr) => qr.id)));
  }

  function toggleOne(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (!qrs.length) {
    return (
      <Card className="flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Plus className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Brak kodów QR</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Utwórz pierwszy dynamiczny kod i zacznij zbierać statystyki skanowania.
          </p>
        </div>
        <Link className={buttonClassName({ size: "md" })} href="/qr-codes/new">
          Nowy QR
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card/70 p-3">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input checked={allSelected} className="accent-teal-300" onChange={toggleAll} type="checkbox" />
          Zaznacz wszystko
        </label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{selected.size} zazn.</span>
          <BulkExportButton disabled={selected.size === 0} qrs={selectedQrs} />
        </div>
      </div>

      <div className="hidden overflow-hidden rounded-lg border border-border bg-card/72 md:block">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-border bg-white/[0.03] text-xs uppercase text-muted-foreground">
              <tr>
                <th className="w-10 px-4 py-3" />
                <th className="px-4 py-3">Kod</th>
                <th className="px-4 py-3">Typ</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Skany</th>
                <th className="px-4 py-3">Utworzono</th>
                <th className="px-4 py-3 text-right">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {qrs.map((qr) => (
                <tr key={qr.id} className="transition hover:bg-white/[0.035]">
                  <td className="px-4 py-4">
                    <input
                      checked={selected.has(qr.id)}
                      className="accent-teal-300"
                      onChange={() => toggleOne(qr.id)}
                      type="checkbox"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <QrPreview
                        background={qr.background_color}
                        className="mx-0 p-1"
                        foreground={qr.foreground_color}
                        logoUrl={qr.logo_url}
                        size={56}
                        value={qr.redirect_url || ""}
                      />
                      <div className="min-w-0">
                        <Link className="font-semibold hover:text-primary" href={`/qr-codes/${qr.id}`}>
                          {qr.name}
                        </Link>
                        <p className="mt-1 max-w-md truncate text-xs text-muted-foreground">{summarizePayload(qr.type, qr.payload)}</p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {qr.folder ? <Badge>{qr.folder.name}</Badge> : null}
                          {qr.tags?.slice(0, 3).map((tag) => (
                            <Badge key={tag.id} tone="accent">
                              {tag.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">{qrTypeLabels[qr.type]}</td>
                  <td className="px-4 py-4">
                    <QrStatusBadge qr={qr} />
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-semibold">{qr.scan_count || 0}</div>
                    <div className="text-xs text-muted-foreground">{qr.unique_scan_count || 0} unikalne</div>
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">{formatDate(qr.created_at, "dd.MM.yyyy")}</td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <ExportButtons compact qr={qr} />
                      <Link
                        className={buttonClassName({ size: "icon", variant: "ghost" })}
                        href={`/qr-codes/${qr.id}`}
                        title="Szczegóły"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-3 md:hidden">
        {qrs.map((qr) => (
          <Card key={qr.id} className="p-4">
            <div className="flex gap-3">
              <input
                checked={selected.has(qr.id)}
                className="mt-1 h-4 w-4 accent-teal-300"
                onChange={() => toggleOne(qr.id)}
                type="checkbox"
              />
              <QrPreview
                background={qr.background_color}
                className="mx-0 shrink-0 p-1"
                foreground={qr.foreground_color}
                logoUrl={qr.logo_url}
                size={74}
                value={qr.redirect_url || ""}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link className="font-semibold hover:text-primary" href={`/qr-codes/${qr.id}`}>
                      {qr.name}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">{qrTypeLabels[qr.type]}</p>
                  </div>
                  <QrStatusBadge qr={qr} />
                </div>
                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{summarizePayload(qr.type, qr.payload)}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="text-sm">
                    <span className="font-semibold">{qr.scan_count || 0}</span>
                    <span className="text-muted-foreground"> skanów</span>
                  </div>
                  <div className="flex gap-2">
                    <CopyButton label="Link" value={qr.redirect_url || ""} />
                    <Link className={buttonClassName({ size: "sm", variant: "secondary" })} href={`/qr-codes/${qr.id}`}>
                      <BarChart3 className="h-4 w-4" />
                      Dane
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ExternalLinkIcon() {
  return <ExternalLink className="h-4 w-4" />;
}
