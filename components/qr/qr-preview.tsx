"use client";

import Image from "next/image";
import * as React from "react";
import QRCode from "qrcode";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function QrPreview({
  value,
  foreground,
  background,
  logoUrl,
  size = 220,
  className
}: {
  value: string;
  foreground: string;
  background: string;
  logoUrl?: string | null;
  size?: number;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    setDataUrl(null);

    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: foreground,
        light: background
      }
    }).then((url) => {
      if (!cancelled) setDataUrl(url);
    });

    return () => {
      cancelled = true;
    };
  }, [background, foreground, size, value]);

  return (
    <div
      className={cn("relative mx-auto flex aspect-square items-center justify-center rounded-lg border border-border bg-white p-3", className)}
      style={{ width: size, maxWidth: "100%" }}
    >
      {dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="Podgląd QR" className="h-full w-full rounded-md object-contain" src={dataUrl} />
      ) : (
        <Skeleton className="h-full w-full bg-slate-200" />
      )}
      {logoUrl ? (
        <div className="absolute left-1/2 top-1/2 flex h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg bg-white p-1.5 shadow-lg">
          <Image alt="" className="h-full w-full object-contain" height={96} src={logoUrl} width={96} />
        </div>
      ) : null}
    </div>
  );
}
