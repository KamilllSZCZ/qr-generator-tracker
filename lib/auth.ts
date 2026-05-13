import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createServerSupabaseClient, createServiceSupabaseClient } from "@/lib/supabase/server";
import { getAdminEmail } from "@/lib/utils";

export async function getSessionUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return user;
}

export async function getCurrentAdmin(): Promise<User | null> {
  const user = await getSessionUser();
  if (!user?.email) return null;

  const adminEmail = getAdminEmail();
  if (adminEmail && user.email.toLowerCase() !== adminEmail) return null;

  await ensureAdminRecord(user);
  return user;
}

export async function ensureAdmin() {
  const user = await getCurrentAdmin();
  if (!user) redirect("/login");
  return user;
}

async function ensureAdminRecord(user: User) {
  try {
    const service = createServiceSupabaseClient();
    const { data: existing, error } = await service
      .from("admin_users")
      .select("user_id,is_active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) return;
    if (existing?.is_active) return;

    const { count } = await service.from("admin_users").select("user_id", { count: "exact", head: true });
    const adminEmail = getAdminEmail();

    if ((count ?? 0) === 0 || (adminEmail && user.email?.toLowerCase() === adminEmail)) {
      await service.from("admin_users").upsert({
        user_id: user.id,
        email: user.email,
        is_active: true
      });
    }
  } catch {
    // The app can still authenticate by ADMIN_EMAIL; RLS setup is documented in README.
  }
}
