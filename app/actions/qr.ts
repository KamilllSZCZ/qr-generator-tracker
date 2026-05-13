"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ensureAdmin } from "@/lib/auth";
import { createSlug, payloadToDestination } from "@/lib/qr";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { JsonRecord, QrType } from "@/lib/types";
import { normalizeUrl } from "@/lib/utils";

const qrTypeSchema = z.enum(["url", "text", "wifi", "phone", "email", "vcard"]);

const qrCommonSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional(),
  type: qrTypeSchema,
  foreground_color: z.string().trim().min(4).max(20),
  background_color: z.string().trim().min(4).max(20),
  folder_id: z.string().uuid().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  logo_url: z.string().nullable().optional(),
  is_active: z.boolean()
});

export async function createQrAction(formData: FormData) {
  await ensureAdmin();
  const supabase = await createServerSupabaseClient();
  const parsed = parseQrForm(formData);
  const logoUrl = await uploadAssetIfPresent(supabase, formData.get("logo_file"), "qr-logos");
  const folderId = await resolveFolderId(supabase, parsed.folder_id, formData);
  const destination = payloadToDestination(parsed.type, parsed.payload);

  const { data, error } = await supabase
    .from("qr_codes")
    .insert({
      slug: createSlug(),
      name: parsed.name,
      description: parsed.description || null,
      type: parsed.type,
      payload: parsed.payload,
      destination,
      folder_id: folderId,
      is_active: parsed.is_active,
      expires_at: parsed.expires_at,
      foreground_color: parsed.foreground_color,
      background_color: parsed.background_color,
      logo_url: logoUrl || parsed.logo_url || null
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  await syncTags(supabase, data.id, formData);
  revalidateQrPaths(data.id);
  redirect(`/qr-codes/${data.id}?toast=created`);
}

export async function updateQrAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") || "");
  const supabase = await createServerSupabaseClient();
  const parsed = parseQrForm(formData);
  const logoUrl = await uploadAssetIfPresent(supabase, formData.get("logo_file"), "qr-logos");
  const folderId = await resolveFolderId(supabase, parsed.folder_id, formData);
  const destination = payloadToDestination(parsed.type, parsed.payload);

  const { error } = await supabase
    .from("qr_codes")
    .update({
      name: parsed.name,
      description: parsed.description || null,
      type: parsed.type,
      payload: parsed.payload,
      destination,
      folder_id: folderId,
      is_active: parsed.is_active,
      expires_at: parsed.expires_at,
      foreground_color: parsed.foreground_color,
      background_color: parsed.background_color,
      logo_url: logoUrl || parsed.logo_url || null
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  await syncTags(supabase, id, formData);
  revalidateQrPaths(id);
  redirect(`/qr-codes/${id}?toast=updated`);
}

export async function deleteQrAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") || "");
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("qr_codes").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  revalidatePath("/qr-codes");
  revalidatePath("/analytics");
  redirect("/qr-codes?toast=deleted");
}

export async function toggleQrAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") || "");
  const isActive = String(formData.get("is_active")) === "true";
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("qr_codes").update({ is_active: isActive }).eq("id", id);
  if (error) throw new Error(error.message);

  revalidateQrPaths(id);
  redirect(`/qr-codes/${id}?toast=updated`);
}

function parseQrForm(formData: FormData) {
  const type = String(formData.get("type") || "url") as QrType;
  const base = qrCommonSchema.parse({
    name: formData.get("name"),
    description: formData.get("description") || "",
    type,
    foreground_color: formData.get("foreground_color") || "#111827",
    background_color: formData.get("background_color") || "#ffffff",
    folder_id: normalizeNullableUuid(formData.get("folder_id")),
    expires_at: normalizeDateTime(formData.get("expires_at")),
    logo_url: normalizeNullableText(formData.get("logo_url")),
    is_active: formData.get("is_active") === "on"
  });

  return {
    ...base,
    payload: parsePayload(type, formData)
  };
}

function parsePayload(type: QrType, formData: FormData): JsonRecord {
  switch (type) {
    case "url":
      return { url: normalizeUrl(String(formData.get("url") || "")) };
    case "text":
      return { text: String(formData.get("text") || "").trim() };
    case "wifi":
      return {
        ssid: String(formData.get("wifi_ssid") || "").trim(),
        password: String(formData.get("wifi_password") || ""),
        encryption: String(formData.get("wifi_encryption") || "WPA"),
        hidden: formData.get("wifi_hidden") === "on"
      };
    case "phone":
      return { phone: String(formData.get("phone") || "").trim() };
    case "email":
      return {
        email: String(formData.get("email") || "").trim(),
        subject: String(formData.get("email_subject") || "").trim(),
        body: String(formData.get("email_body") || "").trim()
      };
    case "vcard":
      return {
        first_name: String(formData.get("first_name") || "").trim(),
        last_name: String(formData.get("last_name") || "").trim(),
        organization: String(formData.get("organization") || "").trim(),
        phone: String(formData.get("contact_phone") || "").trim(),
        email: String(formData.get("contact_email") || "").trim(),
        url: normalizeNullableText(formData.get("contact_url")) || "",
        note: String(formData.get("note") || "").trim()
      };
    default:
      return {};
  }
}

async function resolveFolderId(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  currentFolderId: string | null | undefined,
  formData: FormData
) {
  const newFolder = String(formData.get("new_folder") || "").trim();
  if (!newFolder) return currentFolderId || null;

  const { data, error } = await supabase
    .from("folders")
    .insert({ name: newFolder, color: String(formData.get("new_folder_color") || "#2dd4bf") })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  return data.id as string;
}

async function syncTags(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  qrCodeId: string,
  formData: FormData
) {
  const selectedIds = formData.getAll("tag_ids").map(String).filter(Boolean);
  const newTags = String(formData.get("new_tags") || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const newIds: string[] = [];

  for (const tagName of newTags) {
    const { data: existing } = await supabase.from("tags").select("id").eq("name", tagName).maybeSingle();
    if (existing?.id) {
      newIds.push(existing.id as string);
      continue;
    }

    const { data, error } = await supabase
      .from("tags")
      .insert({ name: tagName, color: "#a78bfa" })
      .select("id")
      .single();

    if (error) throw new Error(error.message);
    newIds.push(data.id as string);
  }

  const tagIds = Array.from(new Set([...selectedIds, ...newIds]));
  const { error: deleteError } = await supabase.from("qr_code_tags").delete().eq("qr_code_id", qrCodeId);
  if (deleteError) throw new Error(deleteError.message);

  if (!tagIds.length) return;

  const { error } = await supabase
    .from("qr_code_tags")
    .insert(tagIds.map((tagId) => ({ qr_code_id: qrCodeId, tag_id: tagId })));

  if (error) throw new Error(error.message);
}

async function uploadAssetIfPresent(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  fileValue: FormDataEntryValue | null,
  folder: string
) {
  if (!(fileValue instanceof File) || fileValue.size === 0) return null;

  const ext = fileValue.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("qr-assets").upload(path, fileValue, {
    contentType: fileValue.type || "image/png",
    upsert: false
  });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from("qr-assets").getPublicUrl(path);
  return data.publicUrl;
}

function normalizeNullableUuid(value: FormDataEntryValue | null) {
  const text = normalizeNullableText(value);
  if (!text || text === "none" || text === "all") return null;
  return text;
}

function normalizeNullableText(value: FormDataEntryValue | null) {
  const text = String(value || "").trim();
  return text || null;
}

function normalizeDateTime(value: FormDataEntryValue | null) {
  const text = String(value || "").trim();
  if (!text) return null;
  return new Date(text).toISOString();
}

function revalidateQrPaths(id: string) {
  revalidatePath("/dashboard");
  revalidatePath("/qr-codes");
  revalidatePath(`/qr-codes/${id}`);
  revalidatePath("/analytics");
}
