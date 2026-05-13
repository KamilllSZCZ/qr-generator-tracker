export type QrType = "url" | "text" | "wifi" | "phone" | "email" | "vcard";

export type QrStatus = "active" | "inactive" | "expired";

export type JsonRecord = Record<string, string | number | boolean | null | undefined>;

export type Folder = {
  id: string;
  name: string;
  color: string;
  created_at: string;
};

export type Tag = {
  id: string;
  name: string;
  color: string;
  created_at: string;
};

export type AppSettings = {
  id: boolean;
  app_name: string;
  redirect_domain: string | null;
  default_foreground_color: string;
  default_background_color: string;
  default_logo_url: string | null;
  created_at: string;
  updated_at: string;
};

export type QrCode = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  type: QrType;
  payload: JsonRecord;
  destination: string;
  folder_id: string | null;
  is_active: boolean;
  expires_at: string | null;
  foreground_color: string;
  background_color: string;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
};

export type QrCodeWithRelations = QrCode & {
  folder?: Folder | null;
  tags?: Tag[];
  scan_count?: number;
  unique_scan_count?: number;
  redirect_url?: string;
};

export type ScanEvent = {
  id: string;
  qr_code_id: string;
  scanned_at: string;
  ip_hash: string | null;
  country: string | null;
  device: string | null;
  os: string | null;
  browser: string | null;
  referrer: string | null;
  user_agent: string | null;
  qr_codes?: Pick<QrCode, "id" | "name" | "slug" | "type"> | null;
};

export type DashboardStats = {
  totalQr: number;
  activeQr: number;
  totalScans: number;
  recentScans: ScanEvent[];
  topQr: Array<QrCodeWithRelations & { scan_count: number; unique_scan_count: number }>;
  dailyScans: Array<{ date: string; scans: number; unique: number }>;
};
