import { AppShell } from "@/components/layout/app-shell";
import { ensureAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, settings] = await Promise.all([ensureAdmin(), getSettings()]);

  return (
    <AppShell appName={settings.app_name} userEmail={user.email || "admin"}>
      {children}
    </AppShell>
  );
}
