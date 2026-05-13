import type { SupabaseClient } from "@supabase/supabase-js";
import { ensureAdmin } from "@/lib/auth";
import { buildRedirectUrl, getQrStatus } from "@/lib/qr";
import { createServerSupabaseClient, createServiceSupabaseClient } from "@/lib/supabase/server";
import type {
  AppSettings,
  DashboardStats,
  Folder,
  QrCode,
  QrCodeWithRelations,
  QrStatus,
  QrType,
  ScanEvent,
  Tag
} from "@/lib/types";

type QrRow = QrCode & {
  folders?: Folder | null;
  qr_code_tags?: Array<{ tags: Tag | null }>;
};

type MetricsRow = {
  qr_code_id: string;
  scan_count: number | string | null;
  unique_scan_count: number | string | null;
  last_scanned_at?: string | null;
};

export type QrFilters = {
  query?: string;
  folderId?: string;
  tagId?: string;
  type?: QrType | "all";
  status?: QrStatus | "all";
};

export type QrStats = {
  scans: ScanEvent[];
  total: number;
  unique: number;
  daily: Array<{ date: string; scans: number; unique: number }>;
  countries: Array<{ name: string; value: number }>;
  devices: Array<{ name: string; value: number }>;
  systems: Array<{ name: string; value: number }>;
  browsers: Array<{ name: string; value: number }>;
};

export async function getSettings(): Promise<AppSettings> {
  const supabase = await createAdminDbClient();
  const { data } = await supabase.from("app_settings").select("*").eq("id", true).maybeSingle();

  return (
    data || {
      id: true,
      app_name: "Private QR",
      redirect_domain: null,
      default_foreground_color: "#111827",
      default_background_color: "#ffffff",
      default_logo_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ) as AppSettings;
}

export async function getFoldersAndTags() {
  const supabase = await createAdminDbClient();
  const [{ data: folders }, { data: tags }] = await Promise.all([
    supabase.from("folders").select("*").order("name"),
    supabase.from("tags").select("*").order("name")
  ]);

  return {
    folders: (folders || []) as Folder[],
    tags: (tags || []) as Tag[]
  };
}

export async function getQrCodes(filters: QrFilters = {}): Promise<QrCodeWithRelations[]> {
  const supabase = await createAdminDbClient();
  let query = supabase
    .from("qr_codes")
    .select("*, folders(*), qr_code_tags(tags(*))")
    .order("created_at", { ascending: false });

  if (filters.folderId && filters.folderId !== "all") query = query.eq("folder_id", filters.folderId);
  if (filters.type && filters.type !== "all") query = query.eq("type", filters.type);

  const { data } = await query;
  const rows = ((data || []) as QrRow[]).filter((row) => applyClientFilters(row, filters));
  const [metrics, settings] = await Promise.all([loadMetrics(supabase, rows.map((row) => row.id)), getSettings()]);

  return rows.map((row) => mapQrRow(row, metrics.get(row.id), settings));
}

export async function getQrById(id: string): Promise<QrCodeWithRelations | null> {
  const supabase = await createAdminDbClient();
  const { data } = await supabase
    .from("qr_codes")
    .select("*, folders(*), qr_code_tags(tags(*))")
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;

  const [metrics, settings] = await Promise.all([loadMetrics(supabase, [id]), getSettings()]);
  return mapQrRow(data as QrRow, metrics.get(id), settings);
}

export async function getQrStats(id: string): Promise<QrStats> {
  const supabase = await createAdminDbClient();
  const { data } = await supabase
    .from("scan_events")
    .select("*, qr_codes(id,name,slug,type)")
    .eq("qr_code_id", id)
    .order("scanned_at", { ascending: false })
    .limit(500);

  return buildStats((data || []) as ScanEvent[]);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [qrCodes, supabase] = await Promise.all([getQrCodes(), createAdminDbClient()]);
  const [{ data: recentScans }, { data: scanRows }] = await Promise.all([
    supabase
      .from("scan_events")
      .select("*, qr_codes(id,name,slug,type)")
      .order("scanned_at", { ascending: false })
      .limit(8),
    supabase
      .from("scan_events")
      .select("id,scanned_at,ip_hash")
      .gte("scanned_at", daysAgoIso(13))
      .order("scanned_at", { ascending: true })
      .limit(2000)
  ]);

  const totalScans = qrCodes.reduce((sum, qr) => sum + Number(qr.scan_count || 0), 0);
  const topQr = qrCodes
    .map((qr) => ({
      ...qr,
      scan_count: Number(qr.scan_count || 0),
      unique_scan_count: Number(qr.unique_scan_count || 0)
    }))
    .sort((a, b) => b.scan_count - a.scan_count)
    .slice(0, 5);

  return {
    totalQr: qrCodes.length,
    activeQr: qrCodes.filter((qr) => getQrStatus(qr) === "active").length,
    totalScans,
    recentScans: (recentScans || []) as ScanEvent[],
    topQr,
    dailyScans: buildDailySeries((scanRows || []) as Pick<ScanEvent, "scanned_at" | "ip_hash">[], 14)
  };
}

export async function getAnalyticsData() {
  const supabase = await createAdminDbClient();
  const [{ data: scans }, qrCodes] = await Promise.all([
    supabase
      .from("scan_events")
      .select("*, qr_codes(id,name,slug,type)")
      .order("scanned_at", { ascending: false })
      .limit(1000),
    getQrCodes()
  ]);

  return {
    qrCodes,
    ...buildStats((scans || []) as ScanEvent[])
  };
}

export async function getPublicQrBySlug(slug: string): Promise<QrCode | null> {
  const service = createServiceSupabaseClient();
  const { data } = await service.from("qr_codes").select("*").eq("slug", slug).maybeSingle();
  return (data || null) as QrCode | null;
}

export async function getPublicSettings(): Promise<AppSettings> {
  const service = createServiceSupabaseClient();
  const { data } = await service.from("app_settings").select("*").eq("id", true).maybeSingle();
  return (
    data || {
      id: true,
      app_name: "Private QR",
      redirect_domain: null,
      default_foreground_color: "#111827",
      default_background_color: "#ffffff",
      default_logo_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ) as AppSettings;
}

async function createAdminDbClient() {
  await ensureAdmin();
  return createServerSupabaseClient();
}

function mapQrRow(row: QrRow, metrics?: MetricsRow, settings?: AppSettings): QrCodeWithRelations {
  return {
    ...row,
    folder: row.folders || null,
    tags: (row.qr_code_tags || []).map((item) => item.tags).filter(Boolean) as Tag[],
    scan_count: Number(metrics?.scan_count || 0),
    unique_scan_count: Number(metrics?.unique_scan_count || 0),
    redirect_url: buildRedirectUrl(row.slug, settings)
  };
}

async function loadMetrics(client: SupabaseClient, ids: string[]) {
  const metrics = new Map<string, MetricsRow>();
  if (!ids.length) return metrics;

  const { data } = await client.from("qr_code_metrics").select("*").in("qr_code_id", ids);
  ((data || []) as MetricsRow[]).forEach((row) => metrics.set(row.qr_code_id, row));
  return metrics;
}

function applyClientFilters(row: QrRow, filters: QrFilters) {
  const query = filters.query?.trim().toLowerCase();
  const status = getQrStatus(row);
  const tags = (row.qr_code_tags || []).map((item) => item.tags?.id).filter(Boolean);

  if (filters.status && filters.status !== "all" && status !== filters.status) return false;
  if (filters.tagId && filters.tagId !== "all" && !tags.includes(filters.tagId)) return false;
  if (!query) return true;

  const haystack = [row.name, row.description, row.destination, row.type, ...(row.qr_code_tags || []).map((item) => item.tags?.name)]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

function buildStats(scans: ScanEvent[]): QrStats {
  const unique = new Set(scans.map((scan) => scan.ip_hash).filter(Boolean)).size;

  return {
    scans,
    total: scans.length,
    unique,
    daily: buildDailySeries(scans, 14),
    countries: countBy(scans, (scan) => scan.country || "Nieznany"),
    devices: countBy(scans, (scan) => scan.device || "Nieznane"),
    systems: countBy(scans, (scan) => scan.os || "Nieznany"),
    browsers: countBy(scans, (scan) => scan.browser || "Nieznana")
  };
}

function buildDailySeries(scans: Array<Pick<ScanEvent, "scanned_at" | "ip_hash">>, days: number) {
  const items = new Map<string, { date: string; scans: number; hashes: Set<string> }>();
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = date.toISOString().slice(0, 10);
    items.set(key, { date: key, scans: 0, hashes: new Set() });
  }

  scans.forEach((scan) => {
    const key = new Date(scan.scanned_at).toISOString().slice(0, 10);
    const item = items.get(key);
    if (!item) return;
    item.scans += 1;
    if (scan.ip_hash) item.hashes.add(scan.ip_hash);
  });

  return Array.from(items.values()).map((item) => ({
    date: item.date.slice(5),
    scans: item.scans,
    unique: item.hashes.size
  }));
}

function countBy(scans: ScanEvent[], pick: (scan: ScanEvent) => string) {
  const counts = new Map<string, number>();
  scans.forEach((scan) => {
    const key = pick(scan);
    counts.set(key, (counts.get(key) || 0) + 1);
  });

  return Array.from(counts, ([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
}

function daysAgoIso(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}
