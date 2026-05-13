import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { QrFilters } from "@/components/qr/qr-filters";
import { QrListClient } from "@/components/qr/qr-list-client";
import { buttonClassName } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { getFoldersAndTags, getQrCodes, type QrFilters as Filters } from "@/lib/db/queries";
import type { QrStatus, QrType } from "@/lib/types";

export const metadata: Metadata = {
  title: "QR Codes"
};

export default async function QrCodesPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const { folders, tags } = await getFoldersAndTags();
  const filters: Filters = {
    query: params.q,
    folderId: params.folder,
    tagId: params.tag,
    status: (params.status as QrStatus | "all" | undefined) || "all",
    type: (params.type as QrType | "all" | undefined) || "all"
  };
  const qrs = await getQrCodes(filters);

  return (
    <>
      <PageHeader
        action={
          <Link className={buttonClassName({ size: "md" })} href="/qr-codes/new">
            <Plus className="h-4 w-4" />
            Nowy QR
          </Link>
        }
        description="Lista dynamicznych kodów z folderami, tagami, eksportem i statusem aktywności."
        title="QR Codes"
      />
      <div className="space-y-5">
        <QrFilters folders={folders} tags={tags} />
        <QrListClient qrs={qrs} />
      </div>
    </>
  );
}
