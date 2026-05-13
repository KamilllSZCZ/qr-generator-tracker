"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { qrTypeLabels } from "@/lib/qr";
import type { Folder, Tag } from "@/lib/types";

export function QrFilters({ folders, tags }: { folders: Folder[]; tags: Tag[] }) {
  const params = useSearchParams();

  return (
    <form action="/qr-codes" className="grid gap-3 rounded-lg border border-border bg-card/70 p-3 md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))_auto]">
      <label className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" defaultValue={params.get("q") || ""} name="q" placeholder="Szukaj QR, tagu, celu..." />
      </label>
      <Select defaultValue={params.get("status") || "all"} name="status">
        <option value="all">Każdy status</option>
        <option value="active">Aktywne</option>
        <option value="inactive">Wyłączone</option>
        <option value="expired">Wygasłe</option>
      </Select>
      <Select defaultValue={params.get("type") || "all"} name="type">
        <option value="all">Każdy typ</option>
        {Object.entries(qrTypeLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <Select defaultValue={params.get("folder") || "all"} name="folder">
        <option value="all">Każdy folder</option>
        {folders.map((folder) => (
          <option key={folder.id} value={folder.id}>
            {folder.name}
          </option>
        ))}
      </Select>
      <Select defaultValue={params.get("tag") || "all"} name="tag">
        <option value="all">Każdy tag</option>
        {tags.map((tag) => (
          <option key={tag.id} value={tag.id}>
            {tag.name}
          </option>
        ))}
      </Select>
      <Button type="submit">Filtruj</Button>
    </form>
  );
}
