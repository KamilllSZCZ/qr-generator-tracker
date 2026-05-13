import type { Metadata } from "next";
import Link from "next/link";
import { Activity, Eye, Plus, QrCode, RadioTower } from "lucide-react";
import { ScanTrendChart } from "@/components/charts/scan-trend";
import { TopQrList } from "@/components/charts/top-qr-list";
import { buttonClassName } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { getDashboardStats } from "@/lib/db/queries";
import { formatRelative } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard"
};

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <>
      <PageHeader
        action={
          <Link className={buttonClassName({ size: "md" })} href="/qr-codes/new">
            <Plus className="h-4 w-4" />
            Nowy QR
          </Link>
        }
        description="Szybki podgląd kondycji kodów, skanów i ostatniej aktywności."
        title="Dashboard"
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard icon={QrCode} label="Wszystkie QR" tone="teal" value={stats.totalQr} />
        <StatCard icon={RadioTower} label="Aktywne QR" tone="violet" value={stats.activeQr} />
        <StatCard icon={Eye} label="Łączne skany" tone="amber" value={stats.totalScans} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.75fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Skany z ostatnich 14 dni</CardTitle>
            <CardDescription>Porównanie wszystkich i unikalnych skanów.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScanTrendChart data={stats.dailyScans} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Najczęściej używane QR</CardTitle>
            <CardDescription>Kody z największą liczbą skanów.</CardDescription>
          </CardHeader>
          <CardContent>
            <TopQrList qrs={stats.topQr} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <CardTitle>Ostatnie skany</CardTitle>
          </div>
          <CardDescription>Najnowsze wejścia przez dynamiczne redirecty.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-3 pr-4">Kod</th>
                  <th className="py-3 pr-4">Kraj</th>
                  <th className="py-3 pr-4">Urządzenie</th>
                  <th className="py-3 pr-4">System</th>
                  <th className="py-3 pr-4">Czas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {stats.recentScans.map((scan) => (
                  <tr key={scan.id}>
                    <td className="py-3 pr-4">
                      <Link className="font-medium hover:text-primary" href={`/qr-codes/${scan.qr_code_id}`}>
                        {scan.qr_codes?.name || "Usunięty QR"}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{scan.country || "Nieznany"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{scan.device || "Nieznane"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{scan.os || "Nieznany"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{formatRelative(scan.scanned_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!stats.recentScans.length ? (
            <div className="rounded-lg border border-border bg-white/[0.04] p-6 text-center text-sm text-muted-foreground">
              Brak zapisanych skanów.
            </div>
          ) : null}
        </CardContent>
      </Card>
    </>
  );
}
