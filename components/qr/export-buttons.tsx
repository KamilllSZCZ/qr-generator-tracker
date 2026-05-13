"use client";

import QRCode from "qrcode";
import JSZip from "jszip";
import { Download, FileArchive, FileCode2, ImageDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QrCodeWithRelations } from "@/lib/types";
import { safeFileName } from "@/lib/utils";

type ExportableQr = Pick<
  QrCodeWithRelations,
  "name" | "redirect_url" | "foreground_color" | "background_color" | "logo_url"
>;

export function ExportButtons({ qr, compact = false }: { qr: ExportableQr; compact?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        aria-label="Eksportuj PNG"
        onClick={() => exportPng(qr)}
        size={compact ? "icon" : "sm"}
        title="Eksportuj PNG"
        type="button"
        variant="secondary"
      >
        <ImageDown className="h-4 w-4" />
        {!compact ? "PNG" : null}
      </Button>
      <Button
        aria-label="Eksportuj SVG"
        onClick={() => exportSvg(qr)}
        size={compact ? "icon" : "sm"}
        title="Eksportuj SVG"
        type="button"
        variant="secondary"
      >
        <FileCode2 className="h-4 w-4" />
        {!compact ? "SVG" : null}
      </Button>
    </div>
  );
}

export async function exportPng(qr: ExportableQr) {
  const dataUrl = await createPngDataUrl(qr);
  downloadDataUrl(dataUrl, `${safeFileName(qr.name)}.png`);
}

export async function exportSvg(qr: ExportableQr) {
  const svg = await QRCode.toString(qr.redirect_url || "", {
    type: "svg",
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: qr.foreground_color,
      light: qr.background_color
    }
  });

  const enriched = qr.logo_url ? injectLogoIntoSvg(svg, qr.logo_url) : svg;
  downloadBlob(new Blob([enriched], { type: "image/svg+xml" }), `${safeFileName(qr.name)}.svg`);
}

export async function exportZip(qrs: ExportableQr[]) {
  const zip = new JSZip();

  await Promise.all(
    qrs.map(async (qr) => {
      const folder = zip.folder(safeFileName(qr.name));
      if (!folder) return;
      const [png, svg] = await Promise.all([createPngDataUrl(qr), createSvgString(qr)]);
      folder.file(`${safeFileName(qr.name)}.png`, dataUrlToBase64(png), { base64: true });
      folder.file(`${safeFileName(qr.name)}.svg`, svg);
    })
  );

  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, "qr-codes.zip");
}

export function BulkExportButton({
  qrs,
  disabled
}: {
  qrs: ExportableQr[];
  disabled?: boolean;
}) {
  return (
    <Button disabled={disabled || qrs.length === 0} onClick={() => exportZip(qrs)} size="sm" type="button" variant="secondary">
      <FileArchive className="h-4 w-4" />
      ZIP
    </Button>
  );
}

export function DownloadIcon() {
  return <Download className="h-4 w-4" />;
}

async function createSvgString(qr: ExportableQr) {
  const svg = await QRCode.toString(qr.redirect_url || "", {
    type: "svg",
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: qr.foreground_color,
      light: qr.background_color
    }
  });
  return qr.logo_url ? injectLogoIntoSvg(svg, qr.logo_url) : svg;
}

async function createPngDataUrl(qr: ExportableQr) {
  const dataUrl = await QRCode.toDataURL(qr.redirect_url || "", {
    width: 1400,
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: qr.foreground_color,
      light: qr.background_color
    }
  });

  if (!qr.logo_url) return dataUrl;
  return drawLogoOnDataUrl(dataUrl, qr.logo_url);
}

async function drawLogoOnDataUrl(dataUrl: string, logoUrl: string) {
  const [qrImage, logoImage] = await Promise.all([loadImage(dataUrl), loadImage(logoUrl)]);
  const canvas = document.createElement("canvas");
  canvas.width = qrImage.width;
  canvas.height = qrImage.height;
  const context = canvas.getContext("2d");
  if (!context) return dataUrl;

  context.drawImage(qrImage, 0, 0);
  const logoSize = canvas.width * 0.19;
  const logoX = (canvas.width - logoSize) / 2;
  const logoY = (canvas.height - logoSize) / 2;
  const padding = canvas.width * 0.025;

  context.fillStyle = "#ffffff";
  roundedRect(context, logoX - padding, logoY - padding, logoSize + padding * 2, logoSize + padding * 2, canvas.width * 0.025);
  context.fill();
  context.drawImage(logoImage, logoX, logoY, logoSize, logoSize);

  return canvas.toDataURL("image/png");
}

function injectLogoIntoSvg(svg: string, logoUrl: string) {
  const overlay =
    '<rect x="38%" y="38%" width="24%" height="24%" rx="4%" fill="#ffffff"/>' +
    `<image href="${logoUrl}" x="41%" y="41%" width="18%" height="18%" preserveAspectRatio="xMidYMid meet"/>`;
  return svg.replace("</svg>", `${overlay}</svg>`);
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function roundedRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function downloadDataUrl(dataUrl: string, name: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = name;
  link.click();
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function dataUrlToBase64(dataUrl: string) {
  return dataUrl.split(",")[1] || "";
}
