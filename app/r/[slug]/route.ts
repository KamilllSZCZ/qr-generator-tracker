import { NextRequest, NextResponse } from "next/server";
import { getSharePath, getQrStatus } from "@/lib/qr";
import { checkRateLimit } from "@/lib/rate-limit";
import { buildScanPayload, getClientIp } from "@/lib/scan";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import type { QrCode } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  {
    params
  }: {
    params: Promise<{ slug: string }>;
  }
) {
  const { slug } = await params;
  const ip = getClientIp(request);
  const rate = checkRateLimit(`${ip}:${slug}`);

  if (!rate.allowed) {
    return new NextResponse("Too many scans. Try again later.", {
      status: 429,
      headers: {
        "retry-after": "60"
      }
    });
  }

  const service = createServiceSupabaseClient();
  const { data } = await service.from("qr_codes").select("*").eq("slug", slug).maybeSingle();
  const qr = data as QrCode | null;
  const origin = new URL(request.url).origin;

  if (!qr) {
    return NextResponse.redirect(new URL("/inactive?reason=missing", origin), 302);
  }

  const status = getQrStatus(qr);
  if (status === "inactive") {
    return NextResponse.redirect(new URL(`/inactive?code=${encodeURIComponent(qr.name)}`, origin), 302);
  }

  if (status === "expired") {
    return NextResponse.redirect(new URL(`/expired?code=${encodeURIComponent(qr.name)}`, origin), 302);
  }

  await service.from("scan_events").insert(buildScanPayload(request, qr.id));

  const sharePath = getSharePath(qr.type, qr.slug);
  if (sharePath) {
    return NextResponse.redirect(new URL(sharePath, origin), 302);
  }

  if (qr.destination.startsWith("tel:") || qr.destination.startsWith("mailto:")) {
    return new NextResponse(buildProtocolRedirectHtml(qr.destination), {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  }

  return NextResponse.redirect(qr.destination, 302);
}

function buildProtocolRedirectHtml(destination: string) {
  const safeDestination = JSON.stringify(destination);
  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Przekierowanie</title>
  <script>window.location.href = ${safeDestination};</script>
</head>
<body style="background:#080c13;color:#f8fafc;font-family:system-ui;margin:0;display:grid;min-height:100vh;place-items:center">
  <a style="color:#2dd4bf" href="${destination}">Otwórz link</a>
</body>
</html>`;
}
