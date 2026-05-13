import type { Metadata } from "next";
import { PowerOff } from "lucide-react";
import { PublicState } from "@/components/layout/public-state";

export const metadata: Metadata = {
  title: "Kod nieaktywny"
};

export default async function InactivePage({
  searchParams
}: {
  searchParams: Promise<{ code?: string; reason?: string }>;
}) {
  const params = await searchParams;
  const missing = params.reason === "missing";

  return (
    <PublicState
      icon={PowerOff}
      title={missing ? "Kod QR nie istnieje" : "Kod QR jest wyłączony"}
      description={missing ? "Nie znaleziono aktywnego redirectu dla tego kodu." : "Administrator tymczasowo wyłączył ten kod."}
    />
  );
}
