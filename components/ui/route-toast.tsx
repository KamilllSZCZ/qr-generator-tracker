"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/ui/toast";

const messages: Record<string, { title: string; description?: string; tone: "success" | "error" | "info" }> = {
  created: { title: "Kod QR został utworzony", tone: "success" },
  updated: { title: "Zmiany zapisane", tone: "success" },
  deleted: { title: "Kod QR został usunięty", tone: "success" },
  settings: { title: "Ustawienia zapisane", tone: "success" },
  login_error: { title: "Nie udało się zalogować", description: "Sprawdź email i hasło.", tone: "error" },
  unauthorized: { title: "Brak dostępu", description: "To konto nie jest administratorem aplikacji.", tone: "error" }
};

export function RouteToast() {
  const params = useSearchParams();
  const { pushToast } = useToast();
  const key = params.get("toast");
  const lastKey = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!key || key === lastKey.current) return;
    const message = messages[key];
    if (message) {
      pushToast(message);
      lastKey.current = key;
    }
  }, [key, pushToast]);

  return null;
}
