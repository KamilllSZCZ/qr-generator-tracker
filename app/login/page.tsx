import type { Metadata } from "next";
import { LockKeyhole, QrCode } from "lucide-react";
import { signInAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = {
  title: "Logowanie"
};

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = params.next || "/dashboard";

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow">
            <QrCode className="h-6 w-6" />
          </div>
          <div>
            <p className="text-lg font-semibold">Private QR</p>
            <p className="text-sm text-muted-foreground">Panel administratora</p>
          </div>
        </div>

        <Card className="glass-panel">
          <CardHeader>
            <div className="flex items-center gap-2">
              <LockKeyhole className="h-4 w-4 text-primary" />
              <CardTitle>Logowanie</CardTitle>
            </div>
            <CardDescription>Dostęp jest ograniczony do jednego konta administratora.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={signInAction} className="space-y-4">
              <input name="next" type="hidden" value={next} />
              <label className="grid gap-2 text-sm">
                Email
                <Input autoComplete="email" name="email" placeholder="admin@example.com" required type="email" />
              </label>
              <label className="grid gap-2 text-sm">
                Hasło
                <Input autoComplete="current-password" name="password" required type="password" />
              </label>
              <Button className="w-full" size="lg" type="submit">
                Zaloguj
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
