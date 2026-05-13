import type { Metadata } from "next";
import Image from "next/image";
import { updateSettingsAction } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { getSettings } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Settings"
};

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <>
      <PageHeader
        description="Ustawienia globalne dla prywatnego panelu, domyślnego wyglądu QR i domeny redirectów."
        title="Settings"
      />

      <form action={updateSettingsAction} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Aplikacja</CardTitle>
            <CardDescription>Nazwa panelu i publiczny host używany w kodach QR.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <label className="grid gap-2 text-sm">
              Nazwa aplikacji
              <Input defaultValue={settings.app_name} name="app_name" required />
            </label>
            <label className="grid gap-2 text-sm">
              Własna domena redirectów
              <Input defaultValue={settings.redirect_domain || ""} name="redirect_domain" placeholder="https://qr.twojadomena.pl" />
            </label>
            <p className="rounded-lg border border-border bg-white/[0.04] p-3 text-sm leading-6 text-muted-foreground">
              Jeśli domena jest pusta, kody QR użyją `NEXT_PUBLIC_APP_URL` z konfiguracji środowiska.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Domyślny wygląd</CardTitle>
            <CardDescription>Stosowany przy tworzeniu nowych kodów QR.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <input name="default_logo_url" type="hidden" value={settings.default_logo_url || ""} />
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-2 text-sm">
                Kolor QR
                <Input defaultValue={settings.default_foreground_color} name="default_foreground_color" type="color" />
              </label>
              <label className="grid gap-2 text-sm">
                Tło
                <Input defaultValue={settings.default_background_color} name="default_background_color" type="color" />
              </label>
            </div>
            <label className="grid gap-2 text-sm">
              Logo domyślne
              <Input accept="image/png,image/jpeg,image/webp,image/svg+xml" name="default_logo_file" type="file" />
            </label>
            {settings.default_logo_url ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-white/[0.04] p-3">
                <Image alt="" className="rounded-md bg-white object-contain p-1" height={52} src={settings.default_logo_url} width={52} />
                <div>
                  <p className="text-sm font-medium">Aktualne logo</p>
                  <p className="text-xs text-muted-foreground">Używane w nowych kodach jako sugestia.</p>
                </div>
              </div>
            ) : null}
            <Button size="lg" type="submit">
              Zapisz ustawienia
            </Button>
          </CardContent>
        </Card>
      </form>
    </>
  );
}
