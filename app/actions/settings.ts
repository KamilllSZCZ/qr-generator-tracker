"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ensureAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizeUrl } from "@/lib/utils";

export async function updateSettingsAction(formData: FormData) {
  await ensureAdmin();
  const supabase = await createServerSupabaseClient();
  const logoUrl = await uploadDefaultLogoIfPresent(supabase, formData.get("default_logo_file"));
  const currentLogo = String(formData.get("default_logo_url") || "").trim() || null;
  const redirectDomain = String(formData.get("redirect_domain") || "").trim();

  const { error } = await supabase
    .from("app_settings")
    .update({
      app_name: String(formData.get("app_name") || "Private QR").trim(),
      redirect_domain: redirectDomain ? normalizeUrl(redirectDomain) : null,
      default_foreground_color: String(formData.get("default_foreground_color") || "#111827"),
      default_background_color: String(formData.get("default_background_color") || "#ffffff"),
      default_logo_url: logoUrl || currentLogo
    })
    .eq("id", true);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  revalidatePath("/qr-codes");
  revalidatePath("/settings");
  redirect("/settings?toast=settings");
}

async function uploadDefaultLogoIfPresent(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  fileValue: FormDataEntryValue | null
) {
  if (!(fileValue instanceof File) || fileValue.size === 0) return null;

  const ext = fileValue.name.split(".").pop()?.toLowerCase() || "png";
  const path = `settings/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("qr-assets").upload(path, fileValue, {
    contentType: fileValue.type || "image/png",
    upsert: false
  });

  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("qr-assets").getPublicUrl(path);
  return data.publicUrl;
}
