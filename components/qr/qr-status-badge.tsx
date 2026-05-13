import { Badge } from "@/components/ui/badge";
import { getQrStatus } from "@/lib/qr";
import type { QrCode } from "@/lib/types";

export function QrStatusBadge({ qr }: { qr: Pick<QrCode, "is_active" | "expires_at"> }) {
  const status = getQrStatus(qr);

  if (status === "active") return <Badge tone="success">Aktywny</Badge>;
  if (status === "expired") return <Badge tone="warning">Wygasł</Badge>;
  return <Badge tone="danger">Wyłączony</Badge>;
}
