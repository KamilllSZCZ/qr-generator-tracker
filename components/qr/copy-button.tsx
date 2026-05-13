"use client";

import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function CopyButton({ value, label = "Kopiuj" }: { value: string; label?: string }) {
  const { pushToast } = useToast();

  return (
    <Button
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        pushToast({ title: "Skopiowano do schowka", tone: "success" });
      }}
      size="sm"
      type="button"
      variant="secondary"
    >
      <Copy className="h-4 w-4" />
      {label}
    </Button>
  );
}
