import { BarChart3, LayoutDashboard, QrCode, Settings } from "lucide-react";

export const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard
  },
  {
    href: "/qr-codes",
    label: "QR Codes",
    icon: QrCode
  },
  {
    href: "/analytics",
    label: "Analytics",
    icon: BarChart3
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings
  }
];
