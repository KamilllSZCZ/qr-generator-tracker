"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DeleteQrForm({
  id,
  action
}: {
  id: string;
  action: (formData: FormData) => void;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("Usunąć ten kod QR razem ze statystykami?")) event.preventDefault();
      }}
    >
      <input name="id" type="hidden" value={id} />
      <Button size="sm" type="submit" variant="danger">
        <Trash2 className="h-4 w-4" />
        Usuń
      </Button>
    </form>
  );
}
