export type PlatformId = "dolap" | "gardrops" | "zebramo" | "modacruz" | "bebecruz";

export interface DraftItem {
  id: number;
  organization_id: string;
  title: string;
  description: string;
  category_path: string;
  brand: string;
  condition_label: string;
  size_label: string | null;
  color_label: string;
  source_cost_tl: number;
  final_price_tl: number;
  confidence_score: number;
  target_platforms: PlatformId[];
  status: "needs_review" | "approved" | "queued" | "publishing" | "published" | "failed" | "rejected";
  image_url: string;
  created_at: string;
}

export interface MarketplaceAccount {
  id: string;
  organization_id: string;
  platform: PlatformId;
  account_name: string;
  status: "connected" | "paused" | "session_expired" | "captcha_required";
  proxy_label: string;
  daily_published: number;
  daily_limit: number;
  last_sync_at: string;
}

export interface QueueItem {
  id: number;
  draft_id: number;
  title: string;
  platform: PlatformId;
  account_name: string;
  state: "queued" | "publishing" | "published" | "failed" | "paused";
  scheduled_at: string;
  retry_count: number;
  last_error: string | null;
}

export interface PricingRule {
  margin_percent: number;
  min_profit_tl: number;
  shipping_buffer_tl: number;
  dolap_commission_rate: number;
  gardrops_commission_rate: number;
  round_to_nearest: number;
  auto_approve_enabled: boolean;
  auto_approve_min_confidence: number;
}

export interface DashboardSummary {
  organization: {
    id: string;
    name: string;
    pairing_code: string;
    telegram_connected: boolean;
    telegram_channel_name: string;
  };
  plan: {
    name: string;
    price_tl: number;
    monthly_quota: number;
    used_quota: number;
    max_accounts: number;
  };
  kpis: {
    published_today: number;
    pending_review: number;
    queued_jobs: number;
    failed_jobs: number;
    active_accounts: number;
    total_accounts: number;
  };
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function getCurrentUserId(): string {
  if (typeof window === "undefined") return "default";
  return window.localStorage.getItem("vitrinflow_user_email") || "default";
}

export function loadPersisted<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const uid = getCurrentUserId();
    const raw = window.localStorage.getItem(`vitrinflow_${uid}_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function savePersisted<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    const uid = getCurrentUserId();
    window.localStorage.setItem(`vitrinflow_${uid}_${key}`, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": getCurrentUserId(),
        ...(init?.headers || {}),
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function calculateNetProfitPrice(
  costTl: number,
  rule: PricingRule,
  platform: "dolap" | "gardrops"
): number {
  const commission =
    platform === "dolap" ? rule.dolap_commission_rate : rule.gardrops_commission_rate;
  const targetProfit = Math.max(costTl * (rule.margin_percent / 100), rule.min_profit_tl);
  const rawPrice = (costTl + targetProfit + rule.shipping_buffer_tl) / Math.max(1 - commission, 0.1);
  const step = Math.max(rule.round_to_nearest, 1);
  return Math.ceil(rawPrice / step) * step;
}

export const FALLBACK_SUMMARY: DashboardSummary = {
  organization: {
    id: "org_vitrin_live",
    name: "VitrinFlow Mağazam",
    pairing_code: "VTR-8492",
    telegram_connected: false,
    telegram_channel_name: "Bağlı değil",
  },
  plan: {
    name: "Büyüme / Pro",
    price_tl: 1290,
    monthly_quota: 1000,
    used_quota: 0,
    max_accounts: 6,
  },
  kpis: {
    published_today: 0,
    pending_review: 0,
    queued_jobs: 0,
    failed_jobs: 0,
    active_accounts: 0,
    total_accounts: 0,
  },
};

export const FALLBACK_DRAFTS: DraftItem[] = [];
export const FALLBACK_ACCOUNTS: MarketplaceAccount[] = [];
export const FALLBACK_QUEUE: QueueItem[] = [];

export const FALLBACK_RULE: PricingRule = {
  margin_percent: 35,
  min_profit_tl: 120,
  shipping_buffer_tl: 45,
  dolap_commission_rate: 0.15,
  gardrops_commission_rate: 0.12,
  round_to_nearest: 10,
  auto_approve_enabled: true,
  auto_approve_min_confidence: 0.88,
};
