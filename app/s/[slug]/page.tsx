import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Contact, Download, KeyRound, Text } from "lucide-react";
import { buttonClassName } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicQrBySlug } from "@/lib/db/queries";
import { formatVCardPayload, getQrStatus } from "@/lib/qr";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const qr = await getPublicQrBySlug(slug);
  return {
    title: qr?.name || "QR"
  };
}

export default async function SharePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const qr = await getPublicQrBySlug(slug);

  if (!qr) notFound();

  const status = getQrStatus(qr);
  if (status === "inactive") redirect("/inactive");
  if (status === "expired") redirect("/expired");

  if (qr.type === "wifi") {
    return (
      <PublicPayload title={qr.name} icon={<KeyRound className="h-7 w-7" />}>
        <dl className="grid gap-3 text-left text-sm">
          <PayloadRow label="Sieć" value={String(qr.payload.ssid || "")} />
          <PayloadRow label="Hasło" value={String(qr.payload.password || "Brak")} />
          <PayloadRow label="Szyfrowanie" value={String(qr.payload.encryption || "WPA")} />
        </dl>
      </PublicPayload>
    );
  }

  if (qr.type === "vcard") {
    const vcard = formatVCardPayload(qr.payload);
    const href = `data:text/vcard;charset=utf-8,${encodeURIComponent(vcard)}`;

    return (
      <PublicPayload title={qr.name} icon={<Contact className="h-7 w-7" />}>
        <div className="space-y-3 text-left text-sm">
          <PayloadRow label="Imię i nazwisko" value={[qr.payload.first_name, qr.payload.last_name].filter(Boolean).join(" ")} />
          <PayloadRow label="Organizacja" value={String(qr.payload.organization || "Brak")} />
          <PayloadRow label="Telefon" value={String(qr.payload.phone || "Brak")} />
          <PayloadRow label="Email" value={String(qr.payload.email || "Brak")} />
        </div>
        <a className={buttonClassName({ className: "mt-5 w-full", size: "lg" })} download={`${qr.name}.vcf`} href={href}>
          <Download className="h-4 w-4" />
          Pobierz kontakt
        </a>
      </PublicPayload>
    );
  }

  return (
    <PublicPayload title={qr.name} icon={<Text className="h-7 w-7" />}>
      <p className="whitespace-pre-wrap rounded-lg border border-border bg-white/[0.04] p-4 text-left text-sm leading-6">
        {String(qr.payload.text || qr.destination)}
      </p>
    </PublicPayload>
  );
}

function PublicPayload({
  title,
  icon,
  children
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="glass-panel w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</div>
          <CardTitle className="mt-4 text-2xl">{title}</CardTitle>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </main>
  );
}

function PayloadRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-white/[0.04] p-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate font-medium">{value || "Brak"}</dd>
    </div>
  );
}
