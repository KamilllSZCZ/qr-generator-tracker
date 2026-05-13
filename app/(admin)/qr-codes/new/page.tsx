import type { Metadata } from "next";
import { createQrAction } from "@/app/actions/qr";
import { QrForm } from "@/components/qr/qr-form";
import { PageHeader } from "@/components/ui/page-header";
import { getFoldersAndTags, getSettings } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Nowy QR"
};

export default async function NewQrPage() {
  const [settings, { folders, tags }] = await Promise.all([getSettings(), getFoldersAndTags()]);

  return (
    <>
      <PageHeader description="Utwórz dynamiczny kod QR i zachowaj możliwość zmiany celu po wydruku." title="Nowy QR" />
      <QrForm action={createQrAction} folders={folders} settings={settings} tags={tags} />
    </>
  );
}
