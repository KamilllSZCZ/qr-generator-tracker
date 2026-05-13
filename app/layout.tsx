import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@/app/globals.css";
import { RouteToast } from "@/components/ui/route-toast";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: {
    default: "Private QR Admin",
    template: "%s | Private QR Admin"
  },
  description: "Prywatny panel do dynamicznych kodów QR, redirectów i analityki.",
  robots: {
    index: false,
    follow: false
  }
};

export const viewport: Viewport = {
  themeColor: "#080c13",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" className="dark">
      <body>
        <ToastProvider>
          <Suspense fallback={null}>
            <RouteToast />
          </Suspense>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
