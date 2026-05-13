import type { AppSettings, JsonRecord, QrCode, QrStatus, QrType } from "@/lib/types";
import { getPublicAppUrl, normalizeUrl } from "@/lib/utils";

export const qrTypeLabels: Record<QrType, string> = {
  url: "URL",
  text: "Tekst",
  wifi: "WiFi",
  phone: "Telefon",
  email: "Email",
  vcard: "Kontakt"
};

export const qrTypeDescriptions: Record<QrType, string> = {
  url: "Dynamiczny link HTTP/HTTPS",
  text: "Tekst wyświetlany na stronie",
  wifi: "Dane sieci WiFi",
  phone: "Szybkie połączenie telefoniczne",
  email: "Gotowa wiadomość email",
  vcard: "Kontakt w formacie vCard"
};

export function buildRedirectUrl(slug: string, settings?: Pick<AppSettings, "redirect_domain"> | null) {
  const base = settings?.redirect_domain?.trim() || getPublicAppUrl();
  return `${base.replace(/\/$/, "")}/r/${slug}`;
}

export function getQrStatus(qr: Pick<QrCode, "is_active" | "expires_at">): QrStatus {
  if (!qr.is_active) return "inactive";
  if (qr.expires_at && new Date(qr.expires_at).getTime() < Date.now()) return "expired";
  return "active";
}

export function createSlug() {
  const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

export function payloadToDestination(type: QrType, payload: JsonRecord) {
  switch (type) {
    case "url":
      return normalizeUrl(String(payload.url || ""));
    case "phone":
      return `tel:${String(payload.phone || "").replace(/\s+/g, "")}`;
    case "email": {
      const email = String(payload.email || "");
      const subject = encodeURIComponent(String(payload.subject || ""));
      const body = encodeURIComponent(String(payload.body || ""));
      const query = [
        subject ? `subject=${subject}` : "",
        body ? `body=${body}` : ""
      ].filter(Boolean);
      return `mailto:${email}${query.length ? `?${query.join("&")}` : ""}`;
    }
    case "wifi":
      return formatWifiPayload(payload);
    case "vcard":
      return formatVCardPayload(payload);
    case "text":
    default:
      return String(payload.text || "");
  }
}

export function getSharePath(type: QrType, slug: string) {
  return type === "url" || type === "phone" || type === "email" ? null : `/s/${slug}`;
}

export function summarizePayload(type: QrType, payload: JsonRecord) {
  switch (type) {
    case "url":
      return String(payload.url || "");
    case "phone":
      return String(payload.phone || "");
    case "email":
      return String(payload.email || "");
    case "wifi":
      return `${payload.ssid || "Sieć"} (${payload.encryption || "WPA"})`;
    case "vcard":
      return [payload.first_name, payload.last_name, payload.organization].filter(Boolean).join(" ");
    case "text":
    default:
      return String(payload.text || "").slice(0, 120);
  }
}

export function formatWifiPayload(payload: JsonRecord) {
  const ssid = escapeWifiValue(String(payload.ssid || ""));
  const password = escapeWifiValue(String(payload.password || ""));
  const encryption = String(payload.encryption || "WPA");
  const hidden = payload.hidden ? "true" : "false";
  return `WIFI:T:${encryption};S:${ssid};P:${password};H:${hidden};;`;
}

export function formatVCardPayload(payload: JsonRecord) {
  const firstName = String(payload.first_name || "");
  const lastName = String(payload.last_name || "");
  const organization = String(payload.organization || "");
  const phone = String(payload.phone || "");
  const email = String(payload.email || "");
  const url = String(payload.url || "");
  const note = String(payload.note || "");

  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${lastName};${firstName};;;`,
    `FN:${[firstName, lastName].filter(Boolean).join(" ")}`,
    organization ? `ORG:${organization}` : "",
    phone ? `TEL;TYPE=CELL:${phone}` : "",
    email ? `EMAIL:${email}` : "",
    url ? `URL:${url}` : "",
    note ? `NOTE:${note}` : "",
    "END:VCARD"
  ]
    .filter(Boolean)
    .join("\n");
}

function escapeWifiValue(value: string) {
  return value.replace(/([\\;,":])/g, "\\$1");
}
