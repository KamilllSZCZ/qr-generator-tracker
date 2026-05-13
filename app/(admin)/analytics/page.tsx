import type { Metadata } from "next";
import Link from "next/link";
import { Globe2, Laptop, MousePointerClick, QrCode, Smartphone, Users } from "lucide-react";
import { CategoryBars } from "@/components/charts/category-bars";
import { ScanTrendChart } from "@/components/charts/scan-trend";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { getAnalyticsData } from "@/lib/db/queries";
import { getQrStatus } from "@/lib/qr";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Analytics"
};

export default async function AnalyticsPage() {
  const analytics = await getAnalyticsData();
  const active = analytics.qrCodes.filter((qr) => getQrStatus(qr) === "active").length;

  return (
    <>
      <PageHeader
        description="Globalne statystyki skanowania z podziałem na kraje, urządzenia, systemy i przeglądarki."
        title="Analytics"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard icon={QrCode} label="Kody QR" value={analytics.qrCodes.length} />
        <StatCard icon={MousePointerClick} label="Skany" tone="amber" value={analytics.total} />
        <StatCard icon={Users} label="Unikalne" tone="violet" value={analytics.unique} />
        <StatCard icon={Smartphone} label="Aktywne QR" tone="rose" value={active} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Trend skanów</CardTitle>
            <CardDescription>Ostatnie 14 dni we wszystkich kodach.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScanTrendChart data={analytics.daily} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kraje</CardTitle>
            <CardDescription>Najczęstsze lokalizacje z nagłówków edge/CDN.</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryBars color="#2dd4bf" data={analytics.countries} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Laptop className="h-4 w-4 text-primary" />
              <CardTitle>Urządzenia</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CategoryBars color="#a78bfa" data={analytics.devices} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Systemy</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryBars color="#f59e0b" data={analytics.systems} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-primary" />
              <CardTitle>Przeglądarki</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CategoryBars color="#fb7185" data={analytics.browsers} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Tabela skanów</CardTitle>
          <CardDescription>Ostatnie 1000 zdarzeń zapisanych przez redirecty.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-3 pr-4">Kod</th>
                  <th className="py-3 pr-4">Data</th>
                  <th className="py-3 pr-4">Kraj</th>
                  <th className="py-3 pr-4">Urządzenie</th>
                  <th className="py-3 pr-4">System</th>
                  <th className="py-3 pr-4">Przeglądarka</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {analytics.scans.map((scan) => (
                  <tr key={scan.id}>
                    <td className="py-3 pr-4">
                      <Link className="font-medium hover:text-primary" href={`/qr-codes/${scan.qr_code_id}`}>
                        {scan.qr_codes?.name || "Usunięty QR"}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{formatDate(scan.scanned_at)}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{scan.country || "Nieznany"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{scan.device || "Nieznane"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{scan.os || "Nieznany"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{scan.browser || "Nieznana"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!analytics.scans.length ? <p className="text-sm text-muted-foreground">Brak danych analitycznych.</p> : null}
        </CardContent>
      </Card>
    </>
  );
}
