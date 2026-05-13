import type { Metadata } from "next";
import { CalendarX } from "lucide-react";
import { PublicState } from "@/components/layout/public-state";

export const metadata: Metadata = {
  title: "Kod wygasł"
};

export default async function ExpiredPage({
  searchParams
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;

  return (
    <PublicState
      icon={CalendarX}
      title="Kod QR wygasł"
      description={params.code ? `Kod "${params.code}" nie jest już aktywny.` : "Ten kod nie jest już aktywny."}
    />
  );
}
