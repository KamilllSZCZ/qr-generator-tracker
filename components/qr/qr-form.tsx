"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { QrPreview } from "@/components/qr/qr-preview";
import { buildRedirectUrl, qrTypeDescriptions, qrTypeLabels } from "@/lib/qr";
import type { AppSettings, Folder, QrCodeWithRelations, QrType, Tag } from "@/lib/types";

type QrFormProps = {
  action: (formData: FormData) => void;
  folders: Folder[];
  tags: Tag[];
  settings: AppSettings;
  initial?: QrCodeWithRelations | null;
};

export function QrForm({ action, folders, tags, settings, initial }: QrFormProps) {
  const [type, setType] = React.useState<QrType>(initial?.type || "url");
  const [foreground, setForeground] = React.useState(initial?.foreground_color || settings.default_foreground_color);
  const [background, setBackground] = React.useState(initial?.background_color || settings.default_background_color);
  const previewUrl = initial?.redirect_url || buildRedirectUrl("preview", settings);
  const payload = initial?.payload || {};

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      {initial ? <input name="id" type="hidden" value={initial.id} /> : null}
      <input name="logo_url" type="hidden" value={initial?.logo_url || settings.default_logo_url || ""} />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informacje</CardTitle>
            <CardDescription>Nazwa, organizacja i dynamiczny cel kodu.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">
                Nazwa
                <Input defaultValue={initial?.name} name="name" placeholder="np. Menu restauracji" required />
              </label>
              <label className="grid gap-2 text-sm">
                Typ
                <Select name="type" onChange={(event) => setType(event.target.value as QrType)} value={type}>
                  {Object.entries(qrTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label} - {qrTypeDescriptions[value as QrType]}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
            <label className="grid gap-2 text-sm">
              Opis
              <Textarea defaultValue={initial?.description || ""} name="description" placeholder="Krótka notatka widoczna tylko w panelu." />
            </label>
            <PayloadFields payload={payload} type={type} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Foldery i tagi</CardTitle>
            <CardDescription>Porządkowanie, filtrowanie i szybkie odnajdywanie kodów.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_120px]">
              <label className="grid gap-2 text-sm">
                Folder
                <Select defaultValue={initial?.folder_id || "none"} name="folder_id">
                  <option value="none">Bez folderu</option>
                  {folders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="grid gap-2 text-sm">
                Kolor nowego
                <Input defaultValue="#2dd4bf" name="new_folder_color" type="color" />
              </label>
            </div>
            <label className="grid gap-2 text-sm">
              Nowy folder
              <Input name="new_folder" placeholder="Utwórz przy zapisie" />
            </label>
            <div className="grid gap-2">
              <span className="text-sm">Tagi</span>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <label
                    key={tag.id}
                    className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border bg-white/[0.04] px-3 text-sm text-muted-foreground transition hover:bg-white/[0.08]"
                  >
                    <input
                      className="accent-teal-300"
                      defaultChecked={initial?.tags?.some((item) => item.id === tag.id)}
                      name="tag_ids"
                      type="checkbox"
                      value={tag.id}
                    />
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tag.color }} />
                    {tag.name}
                  </label>
                ))}
              </div>
            </div>
            <label className="grid gap-2 text-sm">
              Nowe tagi
              <Input name="new_tags" placeholder="np. print, kampania, sklep" />
            </label>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <Card>
          <CardHeader>
            <CardTitle>Wygląd QR</CardTitle>
            <CardDescription>Kolory, logo i szybki podgląd finalnego kodu.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <QrPreview
              background={background}
              foreground={foreground}
              logoUrl={initial?.logo_url || settings.default_logo_url}
              size={260}
              value={previewUrl}
            />
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-2 text-sm">
                Kolor QR
                <Input
                  name="foreground_color"
                  onChange={(event) => setForeground(event.target.value)}
                  type="color"
                  value={foreground}
                />
              </label>
              <label className="grid gap-2 text-sm">
                Tło
                <Input
                  name="background_color"
                  onChange={(event) => setBackground(event.target.value)}
                  type="color"
                  value={background}
                />
              </label>
            </div>
            <label className="grid gap-2 text-sm">
              Logo w środku
              <Input accept="image/png,image/jpeg,image/webp,image/svg+xml" name="logo_file" type="file" />
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Aktywność</CardTitle>
            <CardDescription>Ręczne wyłączenie i automatyczne wygasanie.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <label className="flex items-center justify-between gap-3 rounded-lg border border-border bg-white/[0.04] p-3 text-sm">
              <span>Aktywny</span>
              <input className="h-5 w-5 accent-teal-300" defaultChecked={initial?.is_active ?? true} name="is_active" type="checkbox" />
            </label>
            <label className="grid gap-2 text-sm">
              Data wygaśnięcia
              <Input defaultValue={toDateTimeLocal(initial?.expires_at)} name="expires_at" type="datetime-local" />
            </label>
            <SubmitButton label={initial ? "Zapisz zmiany" : "Utwórz QR"} />
          </CardContent>
        </Card>
      </div>
    </form>
  );
}

function PayloadFields({ type, payload }: { type: QrType; payload: Record<string, unknown> }) {
  if (type === "url") {
    return (
      <label className="grid gap-2 text-sm">
        Link docelowy
        <Input defaultValue={String(payload.url || "")} name="url" placeholder="https://example.com" required type="url" />
      </label>
    );
  }

  if (type === "text") {
    return (
      <label className="grid gap-2 text-sm">
        Tekst
        <Textarea defaultValue={String(payload.text || "")} name="text" placeholder="Treść wyświetlana po skanie." required />
      </label>
    );
  }

  if (type === "wifi") {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm">
          SSID
          <Input defaultValue={String(payload.ssid || "")} name="wifi_ssid" required />
        </label>
        <label className="grid gap-2 text-sm">
          Hasło
          <Input defaultValue={String(payload.password || "")} name="wifi_password" />
        </label>
        <label className="grid gap-2 text-sm">
          Szyfrowanie
          <Select defaultValue={String(payload.encryption || "WPA")} name="wifi_encryption">
            <option value="WPA">WPA/WPA2</option>
            <option value="WEP">WEP</option>
            <option value="nopass">Brak hasła</option>
          </Select>
        </label>
        <label className="flex items-center gap-2 self-end rounded-lg border border-border bg-white/[0.04] p-3 text-sm">
          <input className="accent-teal-300" defaultChecked={Boolean(payload.hidden)} name="wifi_hidden" type="checkbox" />
          Ukryta sieć
        </label>
      </div>
    );
  }

  if (type === "phone") {
    return (
      <label className="grid gap-2 text-sm">
        Numer telefonu
        <Input defaultValue={String(payload.phone || "")} name="phone" placeholder="+48 000 000 000" required type="tel" />
      </label>
    );
  }

  if (type === "email") {
    return (
      <div className="grid gap-4">
        <label className="grid gap-2 text-sm">
          Email
          <Input defaultValue={String(payload.email || "")} name="email" placeholder="kontakt@example.com" required type="email" />
        </label>
        <label className="grid gap-2 text-sm">
          Temat
          <Input defaultValue={String(payload.subject || "")} name="email_subject" />
        </label>
        <label className="grid gap-2 text-sm">
          Treść
          <Textarea defaultValue={String(payload.body || "")} name="email_body" />
        </label>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="grid gap-2 text-sm">
        Imię
        <Input defaultValue={String(payload.first_name || "")} name="first_name" />
      </label>
      <label className="grid gap-2 text-sm">
        Nazwisko
        <Input defaultValue={String(payload.last_name || "")} name="last_name" />
      </label>
      <label className="grid gap-2 text-sm">
        Organizacja
        <Input defaultValue={String(payload.organization || "")} name="organization" />
      </label>
      <label className="grid gap-2 text-sm">
        Telefon
        <Input defaultValue={String(payload.phone || "")} name="contact_phone" type="tel" />
      </label>
      <label className="grid gap-2 text-sm">
        Email
        <Input defaultValue={String(payload.email || "")} name="contact_email" type="email" />
      </label>
      <label className="grid gap-2 text-sm">
        URL
        <Input defaultValue={String(payload.url || "")} name="contact_url" type="url" />
      </label>
      <label className="grid gap-2 text-sm md:col-span-2">
        Notatka
        <Textarea defaultValue={String(payload.note || "")} name="note" />
      </label>
    </div>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} size="lg" type="submit">
      <Save className="h-4 w-4" />
      {pending ? "Zapisywanie..." : label}
    </Button>
  );
}

function toDateTimeLocal(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}
