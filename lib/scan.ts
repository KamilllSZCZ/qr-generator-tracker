import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { UAParser } from "ua-parser-js";

export function getClientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

export function buildScanPayload(request: NextRequest, qrCodeId: string) {
  const userAgent = request.headers.get("user-agent") || "";
  const parser = new UAParser(userAgent);
  const result = parser.getResult();
  const ip = getClientIp(request);

  return {
    qr_code_id: qrCodeId,
    ip_hash: hashIp(ip),
    user_agent: userAgent || null,
    country: request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry") || null,
    device: result.device.type || inferDevice(userAgent),
    os: result.os.name || null,
    browser: result.browser.name || null,
    referrer: request.headers.get("referer")
  };
}

function hashIp(ip: string) {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_APP_URL || "private-qr";
  return createHash("sha256").update(`${ip}:${salt}`).digest("hex");
}

function inferDevice(userAgent: string) {
  if (/mobile|iphone|android/i.test(userAgent)) return "mobile";
  if (/ipad|tablet/i.test(userAgent)) return "tablet";
  return "desktop";
}
