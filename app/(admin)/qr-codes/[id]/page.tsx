import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarClock, MousePointerClick, Users } from "lucide-react";
import { deleteQrAction, toggleQrAction, updateQrAction } from "@/app/actions/qr";
import { CategoryBars } from "@/components/charts/category-bars";
import { ScanTrendChart } from "@/components/charts/scan-trend";
import { CopyButton } from "@/components/qr/copy-button";
import { DeleteQrForm } from "@/components/qr/delete-qr-form";
import { ExportButtons } from "@/components/qr/export-buttons";
import { QrForm } from "@/components/qr/qr-form";
import { QrPreview } from "@/components/qr/qr-preview";
import { QrStatusBadge } from "@/components/qr/qr-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { getFoldersAndTags, getQrById, getQrStats, getSettings } from "@/lib/db/queries";
import { qrTypeLabels, summarizePayload } from "@/lib/qr";
import { formatDate, formatRelative } from "@/lib/utils";

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const qr = await getQrById(id);
  return { title: qr?.name || "QR Details" };
}

export default async function QrDetailsPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [qr, stats, settings, { folders, tags }] = await Promise.all([
    getQrById(id),
    getQrStats(id),
    getSettings(),
    getFoldersAndTags()
  ]);

  if (!qr) notFound();

  return (
    <>
      <PageHeader
        action={
          <>
            <CopyButton label="Link" value={qr.redirect_url || ""} />
            <ExportButtons qr={qr} />
            <form action={toggleQrAction}>
              <input name="id" type="hidden" value={qr.id} />
              <input name="is_active" type="hidden" value={String(!qr.is_active)} />
              <Button size="sm" type="submit" variant="secondary">
                {qr.is_active ? "Wyłącz" : "Włącz"}
              </Button>
            </form>
            <DeleteQrForm action={deleteQrAction} id={qr.id} />
          </>
        }
        description={qr.description || summarizePayload(qr.type, qr.payload)}
        title={qr.name}
      />

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-5">
              <QrPreview
                background={qr.background_color}
                foreground={qr.foreground_color}
                logoUrl={qr.logo_url}
                size={292}
                value={qr.redirect_url || ""}
              />
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <QrStatusBadge qr={qr} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Typ</span>
                  <Badge tone="accent">{qrTypeLabels[qr.type]}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Utworzono</span>
                  <span className="text-sm">{formatDate(qr.created_at, "dd.MM.yyyy")}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Wygasa</span>
                  <span className="text-sm">{formatDate(qr.expires_at, "dd.MM.yyyy HH:mm")}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Organizacja</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {qr.folder ? <Badge>{qr.folder.name}</Badge> : <p className="text-sm text-muted-foreground">Bez folderu</p>}
              <div className="flex flex-wrap gap-2">
                {qr.tags?.map((tag) => (
                  <Badge key={tag.id} tone="accent">
                    {tag.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard icon={MousePointerClick} label="Skany" tone="teal" value={stats.total} />
            <StatCard icon={Users} label="Unikalne" tone="violet" value={stats.unique} />
            <StatCard icon={CalendarClock} label="Ostatni skan" tone="amber" value={stats.scans[0] ? formatRelative(stats.scans[0].scanned_at) : "Brak"} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Trend skanów</CardTitle>
              <CardDescription>Ostatnie 14 dni dla wybranego kodu.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScanTrendChart data={stats.daily} />
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Kraje</CardTitle>
              </CardHeader>
              <CardContent>
                <CategoryBars color="#2dd4bf" data={stats.countries} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Urządzenia</CardTitle>
              </CardHeader>
              <CardContent>
                <CategoryBars color="#a78bfa" data={stats.devices} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Historia skanów</CardTitle>
              <CardDescription>Ostatnie 500 zdarzeń dla tego kodu.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="py-3 pr-4">Czas</th>
                      <th className="py-3 pr-4">Kraj</th>
                      <th className="py-3 pr-4">Urządzenie</th>
                      <th className="py-3 pr-4">System</th>
                      <th className="py-3 pr-4">Browser</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {stats.scans.map((scan) => (
                      <tr key={scan.id}>
                        <td className="py-3 pr-4">{formatDate(scan.scanned_at)}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{scan.country || "Nieznany"}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{scan.device || "Nieznane"}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{scan.os || "Nieznany"}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{scan.browser || "Nieznana"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!stats.scans.length ? <p className="text-sm text-muted-foreground">Brak skanów dla tego kodu.</p> : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-8">
        <PageHeader description="Zmiana tych danych nie wymaga generowania nowego kodu QR." title="Edycja QR" />
        <QrForm action={updateQrAction} folders={folders} initial={qr} settings={settings} tags={tags} />
      </div>
    </>
  );
}
