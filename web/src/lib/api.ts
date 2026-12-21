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
  target_platforms: ("dolap" | "gardrops")[];
  status: "needs_review" | "approved" | "queued" | "publishing" | "published" | "failed" | "rejected";
  image_url: string;
  created_at: string;
}

export interface MarketplaceAccount {
  id: string;
  organization_id: string;
  platform: "dolap" | "gardrops";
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
  platform: "dolap" | "gardrops";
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

export function loadPersisted<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`vitrinflow_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function savePersisted<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`vitrinflow_${key}`, JSON.stringify(value));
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
    id: "org_vitrin_demo",
    name: "Moda Vitrini Butik",
    pairing_code: "VTR-8492",
    telegram_connected: true,
    telegram_channel_name: "VitrinFlow Seçim Kanalı",
  },
  plan: {
    name: "Büyüme / Pro",
    price_tl: 1290,
    monthly_quota: 1000,
    used_quota: 642,
    max_accounts: 6,
  },
  kpis: {
    published_today: 205,
    pending_review: 3,
    queued_jobs: 12,
    failed_jobs: 1,
    active_accounts: 2,
    total_accounts: 3,
  },
};

export const FALLBACK_DRAFTS: DraftItem[] = [
  {
    id: 1041,
    organization_id: "org_vitrin_demo",
    title: "Kadın Kruvaze Kesim Astarlı Siyah Blazer Ceket",
    description:
      "Klasik kruvaze kesime sahip, içi tam astarlı şık siyah blazer ceket. Günlük ve ofis kombinlerinde rahatlıkla kullanılabilir. Kalıbı tamdır, M beden.",
    category_path: "Kadın > Giyim > Ceket & Blazer",
    brand: "Butik / Belirtilmemiş",
    condition_label: "Yeni Etiketli",
    size_label: "M",
    color_label: "Siyah",
    source_cost_tl: 380,
    final_price_tl: 690,
    confidence_score: 0.95,
    target_platforms: ["dolap", "gardrops"],
    status: "needs_review",
    image_url: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&q=80",
    created_at: new Date().toISOString(),
  },
  {
    id: 1042,
    organization_id: "org_vitrin_demo",
    title: "Yüksek Bel Geniş Paça Koyu Mavi Denim Pantolon",
    description:
      "Tok kumaşlı, yüksek bel ve geniş paça kesim koyu mavi denim pantolon. 38 beden, hiç kullanılmamış yeni etiketli ürün.",
    category_path: "Kadın > Giyim > Pantolon & Jean",
    brand: "Butik / Belirtilmemiş",
    condition_label: "Yeni Etiketli",
    size_label: "38",
    color_label: "Lacivert",
    source_cost_tl: 290,
    final_price_tl: 540,
    confidence_score: 0.92,
    target_platforms: ["dolap", "gardrops"],
    status: "needs_review",
    image_url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3240?w=400&q=80",
    created_at: new Date().toISOString(),
  },
  {
    id: 1043,
    organization_id: "org_vitrin_demo",
    title: "Kapitone Zincir Askılı Krem Omuz Çantası",
    description:
      "Şık kapitone dokulu, altın rengi zincir askılı krem omuz çantası. İçi astarlı ve fermuarlı gözlüdür.",
    category_path: "Kadın > Çanta > Omuz Çantası",
    brand: "Butik / Belirtilmemiş",
    condition_label: "Yeni Etiketli",
    size_label: "Standart",
    color_label: "Krem",
    source_cost_tl: 240,
    final_price_tl: 480,
    confidence_score: 0.84,
    target_platforms: ["dolap"],
    status: "needs_review",
    image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80",
    created_at: new Date().toISOString(),
  },
];

export const FALLBACK_ACCOUNTS: MarketplaceAccount[] = [
  {
    id: "acc_dolap_1",
    organization_id: "org_vitrin_demo",
    platform: "dolap",
    account_name: "@modavitrini_ist",
    status: "connected",
    proxy_label: "TR-Istanbul-Res-01",
    daily_published: 84,
    daily_limit: 150,
    last_sync_at: new Date().toISOString(),
  },
  {
    id: "acc_gardrops_1",
    organization_id: "org_vitrin_demo",
    platform: "gardrops",
    account_name: "@modavitrini",
    status: "connected",
    proxy_label: "TR-Istanbul-Res-02",
    daily_published: 79,
    daily_limit: 150,
    last_sync_at: new Date().toISOString(),
  },
  {
    id: "acc_dolap_2",
    organization_id: "org_vitrin_demo",
    platform: "dolap",
    account_name: "@butik_outlet_tr",
    status: "paused",
    proxy_label: "TR-Ankara-Res-04",
    daily_published: 42,
    daily_limit: 120,
    last_sync_at: new Date().toISOString(),
  },
];

export const FALLBACK_QUEUE: QueueItem[] = [
  {
    id: 501,
    draft_id: 1044,
    title: "Oversize Kaşe Uzun Bej Trençkot Kaban",
    platform: "dolap",
    account_name: "@modavitrini_ist",
    state: "published",
    scheduled_at: new Date().toISOString(),
    retry_count: 0,
    last_error: null,
  },
  {
    id: 502,
    draft_id: 1044,
    title: "Oversize Kaşe Uzun Bej Trençkot Kaban",
    platform: "gardrops",
    account_name: "@modavitrini",
    state: "publishing",
    scheduled_at: new Date().toISOString(),
    retry_count: 0,
    last_error: null,
  },
  {
    id: 503,
    draft_id: 1039,
    title: "V Yaka Triko Örgü Ekru Kazak",
    platform: "dolap",
    account_name: "@butik_outlet_tr",
    state: "failed",
    scheduled_at: new Date().toISOString(),
    retry_count: 2,
    last_error: "SESSION_EXPIRED: Dolap oturumu yenilenmeli",
  },
];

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
