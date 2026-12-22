"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  LayoutDashboard,
  FileCheck2,
  Store,
  ListChecks,
  Sliders,
  CreditCard,
  GitBranch,
  Sparkles,
  CheckCircle2,
  XCircle,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Send,
  Copy,
  AlertTriangle,
  LogOut,
  Plus,
  Search,
  TrendingUp,
  Columns3,
  List,
  Edit3,
  X,
  Bold,
  Italic,
  ListOrdered,
  Wand2,
  ArrowUpRight,
  ChevronRight,
  Trash2,
  Menu,
  Bell,
  Bot,
  Package,
  Truck,
  Printer,
  MessageSquare,
  BarChart3,
  Users,
  Upload,
  Rocket,
  Heart,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  apiFetch,
  calculateNetProfitPrice,
  DashboardSummary,
  DraftItem,
  FALLBACK_ACCOUNTS,
  FALLBACK_DRAFTS,
  FALLBACK_QUEUE,
  FALLBACK_RULE,
  FALLBACK_SUMMARY,
  loadPersisted,
  MarketplaceAccount,
  PricingRule,
  QueueItem,
  savePersisted,
} from "@/lib/api";

type TabId = "overview" | "telegram" | "store" | "drafts" | "orders" | "messages" | "offers" | "studio" | "analytics" | "flow" | "accounts" | "queue" | "rules" | "team" | "billing";

interface OrderItem {
  id: string;
  title: string;
  buyer: string;
  platform: "dolap" | "gardrops";
  gross_tl: number;
  net_tl: number;
  carrier: string;
  tracking_code: string | null;
  status: "awaiting_shipment" | "delayed" | "shipped" | "delivered";
  created_at: string;
}

const DEMO_ORDERS: OrderItem[] = [
  {
    id: "ORD-8421",
    title: "Kadın Kruvaze Astarlı Siyah Blazer Ceket (M)",
    buyer: "@ayse_yılmaz",
    platform: "dolap",
    gross_tl: 690,
    net_tl: 586,
    carrier: "Yurtiçi Kargo",
    tracking_code: "YK-90481234",
    status: "awaiting_shipment",
    created_at: "Bugün 11:20",
  },
  {
    id: "ORD-8419",
    title: "Kapitone Zincir Askılı Taba Omuz Çantası",
    buyer: "@zeynep_k",
    platform: "gardrops",
    gross_tl: 540,
    net_tl: 475,
    carrier: "Aras Kargo",
    tracking_code: null,
    status: "delayed",
    created_at: "Dün 18:45",
  },
  {
    id: "ORD-8412",
    title: "Yüksek Bel Geniş Paça Denim Pantolon (38)",
    buyer: "@elif_d",
    platform: "dolap",
    gross_tl: 580,
    net_tl: 493,
    carrier: "PTT Kargo",
    tracking_code: "PTT-33819201",
    status: "shipped",
    created_at: "2 gün önce",
  },
];

const DEMO_DRAFTS: DraftItem[] = [
  {
    id: 2001,
    organization_id: "demo",
    title: "Kadın Kruvaze Kesim Astarlı Siyah Blazer Ceket",
    description: "Klasik kruvaze kesim, içi tam astarlı şık siyah blazer ceket. M beden, yeni etiketli.",
    category_path: "Kadın > Giyim > Ceket & Blazer",
    brand: "Butik / Belirtilmemiş",
    condition_label: "Yeni Etiketli",
    size_label: "M",
    color_label: "Siyah",
    source_cost_tl: 380,
    final_price_tl: 690,
    confidence_score: 0.96,
    target_platforms: ["dolap", "gardrops"],
    status: "needs_review",
    image_url: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=300&q=80",
    created_at: new Date().toISOString(),
  },
  {
    id: 2002,
    organization_id: "demo",
    title: "Kapitone Zincir Askılı Taba Omuz Çantası",
    description: "Şık kapitone dokulu, altın rengi zincir askılı omuz çantası. İçi astarlı ve fermuarlı.",
    category_path: "Kadın > Çanta > Omuz Çantası",
    brand: "Butik / Belirtilmemiş",
    condition_label: "Yeni Etiketli",
    size_label: "Standart",
    color_label: "Taba",
    source_cost_tl: 260,
    final_price_tl: 540,
    confidence_score: 0.93,
    target_platforms: ["dolap", "gardrops"],
    status: "queued",
    image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&q=80",
    created_at: new Date().toISOString(),
  },
];

interface TelegramChannel {
  id: string;
  name: string;
  username: string;
  active: boolean;
  today_items: number;
}

interface TelegramFeedItem {
  id: number;
  channel_name: string;
  raw_text: string;
  cost_tl: number;
  size: string;
  image_url: string;
  imported: boolean;
}

const DEFAULT_CHANNELS: TelegramChannel[] = [];
const DEFAULT_FEED: TelegramFeedItem[] = [];

const WEEKLY_DATA = [
  { day: "Pzt", dolap: 68, gardrops: 54 },
  { day: "Sal", dolap: 82, gardrops: 71 },
  { day: "Çar", dolap: 95, gardrops: 79 },
  { day: "Per", dolap: 76, gardrops: 64 },
  { day: "Cum", dolap: 112, gardrops: 94 },
  { day: "Cmt", dolap: 128, gardrops: 108 },
  { day: "Paz", dolap: 104, gardrops: 101 },
];

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [isDemoMode, setIsDemoMode] = useState(false);

  function selectTab(tab: TabId) {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.set("tab", tab);
      window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
    }
  }
  const [summary, setSummary] = useState<DashboardSummary>(FALLBACK_SUMMARY);
  const [drafts, setDrafts] = useState<DraftItem[]>(FALLBACK_DRAFTS);
  const [accounts, setAccounts] = useState<MarketplaceAccount[]>(FALLBACK_ACCOUNTS);
  const [queue, setQueue] = useState<QueueItem[]>(FALLBACK_QUEUE);
  const [rule, setRule] = useState<PricingRule>(FALLBACK_RULE);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [draftView, setDraftView] = useState<"list" | "kanban">("list");
  const [editingDraft, setEditingDraft] = useState<DraftItem | null>(null);
  const [selectedNode, setSelectedNode] = useState<string>("ai");
  const [sampleCost, setSampleCost] = useState<number>(380);

  const [showNewDraft, setShowNewDraft] = useState(false);
  const [newDraftText, setNewDraftText] = useState("Oversize Siyah Deri Ceket M beden yeni etiketli");
  const [newDraftCost, setNewDraftCost] = useState(420);

  const [showNewAccount, setShowNewAccount] = useState(false);
  const [newAccPlatform, setNewAccPlatform] = useState<"dolap" | "gardrops" | "zebramo" | "modacruz" | "bebecruz">("dolap");
  const [newAccName, setNewAccName] = useState("");
  const [newAccPassword, setNewAccPassword] = useState("");
  const [newAccLimit, setNewAccLimit] = useState(50);
  const [accConnecting, setAccConnecting] = useState(false);

  const [channels, setChannels] = useState<TelegramChannel[]>(DEFAULT_CHANNELS);
  const [tgFeed, setTgFeed] = useState<TelegramFeedItem[]>(DEFAULT_FEED);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelUser, setNewChannelUser] = useState("");

  // Telegram Userbot (MTProto) Login State
  const [tgPhone, setTgPhone] = useState("+90");
  const [tgCode, setTgCode] = useState("");
  const [tgPassword, setTgPassword] = useState("");
  const [tgStep, setTgStep] = useState<"phone" | "code" | "2fa" | "connected">("phone");
  const [tgLoading, setTgLoading] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [groupSearch, setGroupSearch] = useState("");
  const [currentUserEmail, setCurrentUserEmail] = useState<string>("");
  const [activeChannel, setActiveChannel] = useState<"all" | "dolap" | "gardrops" | "zebramo" | "modacruz" | "bebecruz">("all");

  // Zhoes-inspired Offer Rules & Visual Studio & Cross-Channel Stock Sync
  const [offerAutoEnabled, setOfferAutoEnabled] = useState(true);
  const [offerMinAcceptPct, setOfferMinAcceptPct] = useState(85);
  const [offerCounterPct, setOfferCounterPct] = useState(92);
  const [offerSamplePrice, setOfferSamplePrice] = useState(690);
  const [crossChannelSync, setCrossChannelSync] = useState(true);
  const [studioPreset, setStudioPreset] = useState<"white" | "gray" | "marble" | "wood">("white");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState("");
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [orderFilter, setOrderFilter] = useState<"all" | "awaiting_shipment" | "delayed" | "shipped">("all");
  const [autoShippingCode, setAutoShippingCode] = useState(true);
  const [draftStatusFilter, setDraftStatusFilter] = useState<"all" | "needs_review" | "queued" | "published">("all");
  const [stockMap, setStockMap] = useState<Record<number, number>>({});
  const [storeFilter, setStoreFilter] = useState<"active" | "sold" | "archive" | "campaign">("active");
  const [bulkPricePct, setBulkPricePct] = useState<number>(10);
  const [buyerMessages, setBuyerMessages] = useState([
    {
      id: "m1",
      buyer: "@selin_k",
      platform: "dolap",
      product: "Kruvaze Astarlı Siyah Blazer Ceket",
      question: "Merhaba, kalıbı dar mı yoksa tam beden mi? Bir de son fiyat ne olur?",
      reply: "",
      answered: false,
    },
    {
      id: "m2",
      buyer: "@melis_34",
      platform: "gardrops",
      product: "Kapitone Zincir Askılı Taba Omuz Çantası",
      question: "Bugün kargoya verebilir misiniz, içine telefon ve cüzdan rahat sığar mı?",
      reply: "",
      answered: false,
    },
  ]);
  const [analyticsRange, setAnalyticsRange] = useState<"7d" | "30d" | "90d">("30d");
  const [teamMembers, setTeamMembers] = useState([
    { id: "tm1", email: "sahip@vitrinflow.ai", role: "Sahip (Owner)", status: "Aktif" },
  ]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Editör");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const demo = params.get("demo") === "1";
      const token = window.localStorage.getItem("vitrinflow_token");
      if (!demo && !token) {
        router.replace("/login");
        return;
      }
      setIsDemoMode(demo && !token);
      if (demo && !token) {
        setOrders(DEMO_ORDERS);
        setDrafts(DEMO_DRAFTS);
        setSummary((prev) => ({
          ...prev,
          plan: { ...prev.plan, used_quota: 284 },
          kpis: { ...prev.kpis, published_today: 47, pending_review: 1, active_accounts: 2, total_accounts: 2 },
        }));
      }
      const urlTab = params.get("tab") as TabId | null;
      const validTabs: TabId[] = ["overview", "telegram", "store", "drafts", "orders", "messages", "offers", "studio", "analytics", "flow", "accounts", "queue", "rules", "team", "billing"];
      if (urlTab && validTabs.includes(urlTab)) {
        setActiveTab(urlTab);
      }
      setCurrentUserEmail(window.localStorage.getItem("vitrinflow_user_email") || (demo ? "Önizleme Modu" : "Misafir"));
    }
    setSummary(loadPersisted("summary", FALLBACK_SUMMARY));
    setDrafts(loadPersisted("drafts", FALLBACK_DRAFTS));
    setAccounts(loadPersisted("accounts", FALLBACK_ACCOUNTS));
    setQueue(loadPersisted("queue", FALLBACK_QUEUE));
    setRule(loadPersisted("rule", FALLBACK_RULE));
    setChannels(loadPersisted("channels", DEFAULT_CHANNELS));
    setTgFeed(loadPersisted("tgFeed", DEFAULT_FEED));

    async function loadData() {
      const [s, d, a, q, r] = await Promise.all([
        apiFetch<DashboardSummary>("/api/v1/dashboard/summary"),
        apiFetch<DraftItem[]>("/api/v1/drafts"),
        apiFetch<{ marketplace_accounts: MarketplaceAccount[] }>("/api/v1/accounts"),
        apiFetch<QueueItem[]>("/api/v1/queue"),
        apiFetch<PricingRule>("/api/v1/rules"),
      ]);
      if (s) setSummary(s);
      if (d) setDrafts(d);
      if (a?.marketplace_accounts) setAccounts(a.marketplace_accounts);
      if (q) setQueue(q);
      if (r) setRule(r);
    }
    loadData();
  }, []);

  useEffect(() => { savePersisted("summary", summary); }, [summary]);
  useEffect(() => { savePersisted("drafts", drafts); }, [drafts]);
  useEffect(() => { savePersisted("accounts", accounts); }, [accounts]);
  useEffect(() => { savePersisted("queue", queue); }, [queue]);
  useEffect(() => { savePersisted("rule", rule); }, [rule]);
  useEffect(() => { savePersisted("channels", channels); }, [channels]);
  useEffect(() => { savePersisted("tgFeed", tgFeed); }, [tgFeed]);

  function handleAddChannel(e: React.FormEvent) {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    const ch: TelegramChannel = {
      id: `ch_${Date.now()}`,
      name: newChannelName.trim(),
      username: newChannelUser.startsWith("@") ? newChannelUser : `@${newChannelUser || "toptan_kanal"}`,
      active: true,
      today_items: 0,
    };
    setChannels((prev) => [ch, ...prev]);
    if (supabase) {
      void supabase.from("telegram_channels").insert({ name: ch.name, username: ch.username, is_active: true });
    }
    setNewChannelName("");
    setNewChannelUser("");
    toast.success("Telegram Kanalı Eklendi", { description: `${ch.name} dinlemeye alındı.` });
  }

  function handleImportFromTelegram(item: TelegramFeedItem) {
    const cleanTitle = item.raw_text
      .replace(/zara model|toptan|seri|adetli|geliş\s*\d+\s*tl/gi, "")
      .trim()
      .replace(/\s+/g, " ");
    const title = (cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1)).slice(0, 58);
    const price = calculateNetProfitPrice(item.cost_tl, rule, "dolap");
    const newDraft: DraftItem = {
      id: Date.now(),
      organization_id: summary.organization.id,
      title,
      description: `${title}. Toptancı dili temizlendi, SEO uyumlu açıklama hazırlandı. Beden: ${item.size}.`,
      category_path: "Kadın > Giyim > Yeni Gelenler",
      brand: "Butik / Belirtilmemiş",
      condition_label: "Yeni Etiketli",
      size_label: item.size,
      color_label: "Belirtilmemiş",
      source_cost_tl: item.cost_tl,
      final_price_tl: price,
      confidence_score: 0.94,
      target_platforms: ["dolap", "gardrops"],
      status: "queued",
      image_url: item.image_url,
      created_at: new Date().toISOString(),
    };
    setDrafts((prev) => [newDraft, ...prev]);
    setQueue((prev) => [
      {
        id: Date.now() + 1,
        draft_id: newDraft.id,
        title: newDraft.title,
        platform: "dolap",
        account_name: "@modavitrini_ist",
        state: "queued",
        scheduled_at: new Date().toISOString(),
        retry_count: 0,
        last_error: null,
      },
      {
        id: Date.now() + 2,
        draft_id: newDraft.id,
        title: newDraft.title,
        platform: "gardrops",
        account_name: "@modavitrini",
        state: "queued",
        scheduled_at: new Date().toISOString(),
        retry_count: 0,
        last_error: null,
      },
      ...prev,
    ]);
    setTgFeed((prev) => prev.map((f) => (f.id === item.id ? { ...f, imported: true } : f)));
    toast.success("AI Düzenledi ve Kuyruğa Aldı!", {
      description: `${title} → ₺${price} (Dolap + Gardrops)`,
    });
  }

  async function handleCreateDraft(e: React.FormEvent) {
    e.preventDefault();
    const created = await apiFetch<DraftItem>("/api/v1/drafts", {
      method: "POST",
      body: JSON.stringify({
        raw_text: newDraftText,
        source_cost_tl: newDraftCost,
        size_label: "M",
        target_platforms: ["dolap", "gardrops"],
      }),
    });
    const fallbackItem: DraftItem = created || {
      id: Date.now(),
      organization_id: summary.organization.id,
      title: newDraftText.slice(0, 58),
      description: `${newDraftText}. Yapay zeka tarafından SEO uyumlu olarak düzenlendi.`,
      category_path: "Kadın > Giyim > Genel",
      brand: "Butik / Belirtilmemiş",
      condition_label: "Yeni Etiketli",
      size_label: "M",
      color_label: "Siyah",
      source_cost_tl: newDraftCost,
      final_price_tl: calculateNetProfitPrice(newDraftCost, rule, "dolap"),
      confidence_score: 0.92,
      target_platforms: ["dolap", "gardrops"],
      status: "needs_review",
      image_url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&q=80",
      created_at: new Date().toISOString(),
    };
    setDrafts((prev) => [fallbackItem, ...prev]);
    setShowNewDraft(false);
    toast.success("AI Taslak Oluşturuldu", {
      description: `${fallbackItem.title} — Satış: ₺${fallbackItem.final_price_tl}`,
    });
  }

  async function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    setAccConnecting(true);
    const res = await apiFetch<{ status: string; account: MarketplaceAccount }>(
      "/api/v1/accounts/connect-login",
      {
        method: "POST",
        body: JSON.stringify({
          platform: newAccPlatform,
          username: newAccName,
          password: newAccPassword,
          daily_limit: newAccLimit,
        }),
      }
    );
    setAccConnecting(false);
    const created = res?.account;
    const fallbackAcc: MarketplaceAccount = created || {
      id: `acc_${Date.now()}`,
      organization_id: summary.organization.id,
      platform: newAccPlatform,
      account_name: newAccName.startsWith("@") ? newAccName : `@${newAccName}`,
      status: "connected",
      proxy_label: "TR-Istanbul-Res-Auto",
      daily_published: 0,
      daily_limit: newAccLimit,
      last_sync_at: new Date().toISOString(),
    };
    setAccounts((prev) => [...prev, fallbackAcc]);
    if (supabase) {
      void supabase.from("marketplace_accounts").insert({
        platform: fallbackAcc.platform,
        store_handle: fallbackAcc.account_name,
        proxy_label: fallbackAcc.proxy_label,
        daily_limit: fallbackAcc.daily_limit,
      });
    }
    setNewAccName("");
    setNewAccPassword("");
    setShowNewAccount(false);
    toast.success("Mağaza Oturumu Bağlandı!", {
      description: `${fallbackAcc.account_name} (${fallbackAcc.platform.toUpperCase()}) şifreli oturumla aktif.`,
    });
  }

  async function handleBulkAction(ids: number[], action: "approve" | "reject") {
    if (ids.length === 0) return;
    await apiFetch("/api/v1/drafts/bulk-action", {
      method: "POST",
      body: JSON.stringify({ draft_ids: ids, action }),
    });
    setDrafts((prev) =>
      prev.map((d) =>
        ids.includes(d.id) ? { ...d, status: action === "approve" ? "queued" : "rejected" } : d
      )
    );
    if (action === "approve") {
      const approved = drafts.filter((d) => ids.includes(d.id));
      const newJobs: QueueItem[] = approved.flatMap((d, idx) =>
        d.target_platforms.map((p, pIdx) => ({
          id: Date.now() + idx * 10 + pIdx,
          draft_id: d.id,
          title: d.title,
          platform: p,
          account_name: p === "dolap" ? "@modavitrini_ist" : "@modavitrini",
          state: "queued",
          scheduled_at: new Date().toISOString(),
          retry_count: 0,
          last_error: null,
        }))
      );
      setQueue((prev) => [...newJobs, ...prev]);
      toast.success(`${ids.length} Taslak Kuyruğa Alındı`, {
        description: "Dolap ve Gardrops worker havuzuna adil sırayla dağıtıldı.",
      });
    } else {
      toast.info(`${ids.length} taslak reddedildi.`);
    }
    setSelectedIds([]);
  }

  async function handleSaveEditingDraft() {
    if (!editingDraft) return;
    setDrafts((prev) => prev.map((d) => (d.id === editingDraft.id ? editingDraft : d)));
    await apiFetch(`/api/v1/drafts/${editingDraft.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: editingDraft.title,
        description: editingDraft.description,
        final_price_tl: editingDraft.final_price_tl,
      }),
    });
    toast.success("İlan Güncellendi", { description: editingDraft.title });
    setEditingDraft(null);
  }

  async function handleToggleAccount(id: string) {
    await apiFetch(`/api/v1/accounts/${id}/toggle-pause`, { method: "POST" });
    setAccounts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === "connected" ? "paused" : "connected" } : a
      )
    );
    toast.info("Mağaza durumu güncellendi.");
  }

  async function handleDeleteAccount(id: string, name: string) {
    await apiFetch(`/api/v1/accounts/${id}`, { method: "DELETE" });
    setAccounts((prev) => prev.filter((a) => a.id !== id));
    toast.info(`${name} mağazası kaldırıldı.`);
  }

  function handleDeleteChannel(id: string, name: string) {
    setChannels((prev) => prev.filter((c) => c.id !== id));
    toast.info(`${name} kanalı kaldırıldı.`);
  }

  function handleDeleteFeedItem(id: number) {
    setTgFeed((prev) => prev.filter((f) => f.id !== id));
    toast.info("Ürün listeden kaldırıldı.");
  }

  async function handleTgSendCode(e: React.FormEvent) {
    e.preventDefault();
    setTgLoading(true);
    const res = await apiFetch<{ status: string }>("/api/v1/telegram/send-code", {
      method: "POST",
      body: JSON.stringify({ phone: tgPhone }),
    });
    setTgLoading(false);
    if (res?.status === "code_sent") {
      setTgStep("code");
      toast.success("Telegram Giriş Kodu Gönderildi", {
        description: "Telegram uygulamanıza gelen 5 haneli kodu girin.",
      });
    } else {
      toast.error("Telegram kodu gönderilemedi", {
        description:
          "Numaranızı +905XXXXXXXXX şeklinde başında +90 ile yazın. Bulut sunucusu uyku modundaysa 15 saniye sonra tekrar deneyin.",
      });
    }
  }

  async function handleTgVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setTgLoading(true);
    const res = await apiFetch<{ status: string }>("/api/v1/telegram/verify-code", {
      method: "POST",
      body: JSON.stringify({ phone: tgPhone, code: tgCode, password: tgPassword || undefined }),
    });
    setTgLoading(false);
    if (res?.status === "2fa_required") {
      setTgStep("2fa");
      toast.info("İki Adımlı Doğrulama (2FA) şifrenizi girin.");
    } else if (res?.status === "authorized") {
      setTgStep("connected");
      toast.success("Telegram Hesabınız Bağlandı!");
      await handleSyncTelegramDialogs();
    } else {
      toast.error("Kod veya şifre doğrulanamadı. Lütfen tekrar deneyin.");
    }
  }

  async function handleSyncTelegramDialogs() {
    const dialogs = await apiFetch<
      { id: string; name: string; username: string; active: boolean; unread_count: number }[]
    >("/api/v1/telegram/dialogs");
    if (dialogs && dialogs.length > 0) {
      setChannels(
        dialogs.map((d) => ({
          id: d.id,
          name: d.name,
          username: d.username,
          active: true,
          today_items: d.unread_count,
        }))
      );
      toast.success(`${dialogs.length} Telegram grubu/kanalı yüklendi!`);
    } else {
      toast.info("Grup listesi alınamadı (Telegram oturumu bağlı değil).");
    }
  }

  async function handleLoadGroupMessages(ch: TelegramChannel) {
    setSelectedGroupId(ch.id);
    const numericId = Number(ch.id);
    if (Number.isNaN(numericId)) {
      toast.info(`${ch.name} demo kanalı seçildi.`);
      return;
    }
    const msgs = await apiFetch<TelegramFeedItem[]>(`/api/v1/telegram/messages/${numericId}`);
    if (msgs && msgs.length > 0) {
      setTgFeed(msgs.map((m) => ({ ...m, channel_name: ch.name })));
      toast.success(`${ch.name} grubundan ${msgs.length} ürün çekildi!`);
    } else {
      setTgFeed([]);
      toast.info("Bu grupta yeni ürün mesajı bulunamadı.");
    }
  }

  async function handleRetryJob(id: number) {
    await apiFetch(`/api/v1/queue/${id}/retry`, { method: "POST" });
    setQueue((prev) =>
      prev.map((j) =>
        j.id === id ? { ...j, state: "queued", retry_count: j.retry_count + 1, last_error: null } : j
      )
    );
    toast.success("İş yeniden kuyruğa alındı.");
  }

  async function handleGlobalQueue(action: "pause-all" | "resume-all") {
    await apiFetch(`/api/v1/queue/${action}`, { method: "POST" });
    setQueue((prev) =>
      prev.map((j) => {
        if (action === "pause-all" && j.state === "queued") return { ...j, state: "paused" };
        if (action === "resume-all" && j.state === "paused") return { ...j, state: "queued" };
        return j;
      })
    );
    if (action === "pause-all") {
      toast.warning("Tüm Kuyruk Duraklatıldı");
    } else {
      toast.success("Tüm Kuyruk Devam Ediyor");
    }
  }

  async function handleSaveRule() {
    await apiFetch("/api/v1/rules", { method: "PUT", body: JSON.stringify(rule) });
    toast.success("Otomasyon Kuralları Kaydedildi");
  }

  async function handleUpgradePlan(code: "starter" | "pro" | "scale", name: string, quota: number, price: number) {
    await apiFetch("/api/v1/billing/upgrade", {
      method: "POST",
      body: JSON.stringify({ plan_code: code }),
    });
    setSummary((prev) => ({
      ...prev,
      plan: { ...prev.plan, name, monthly_quota: quota, price_tl: price },
    }));
    toast.success(`Paketiniz ${name} olarak güncellendi.`);
  }

  const filteredDrafts = drafts.filter(
    (d) =>
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.category_path.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const pendingDrafts = drafts.filter((d) => d.status === "needs_review");
  const quotaPercent = Math.min(
    100,
    Math.round((summary.plan.used_quota / summary.plan.monthly_quota) * 100)
  );

  const navItems: { id: TabId; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: "overview", label: "Ana Sayfa", icon: LayoutDashboard },
    { id: "telegram", label: "Telegram Kanalları", icon: Send, badge: tgFeed.filter((f) => !f.imported).length || undefined },
    { id: "drafts", label: "Depo & Taslaklar", icon: FileCheck2, badge: pendingDrafts.length },
    { id: "store", label: "Mağazam (İlanlar)", icon: Store },
    { id: "orders", label: "Siparişler & Kargo", icon: Package, badge: orders.filter((o) => o.status === "awaiting_shipment" || o.status === "delayed").length || undefined },
    { id: "messages", label: "Mesaj & Yorumlar", icon: MessageSquare, badge: buyerMessages.filter((m) => !m.answered).length || undefined },
    { id: "offers", label: "Teklif Kuralları", icon: TrendingUp },
    { id: "studio", label: "Görsel Stüdyo", icon: Wand2 },
    { id: "analytics", label: "Analiz & Raporlar", icon: BarChart3 },
    { id: "flow", label: "Otomasyon Akışı", icon: GitBranch },
    { id: "accounts", label: "Hesap Bağla", icon: Store },
    { id: "queue", label: "Canlı Kuyruk", icon: ListChecks, badge: queue.filter((q) => q.state === "failed").length || undefined },
    { id: "rules", label: "Fiyat & Stok Koruması", icon: Sliders },
    { id: "team", label: "Ekip & İçe Aktar", icon: Users },
    { id: "billing", label: "Paketler & Kota", icon: CreditCard },
  ];

  const currentTabLabel = navItems.find((n) => n.id === activeTab)?.label || "Genel Bakış";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-28 overflow-x-hidden">
      {isDemoMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-600 px-6 py-2 text-xs font-semibold text-white">
          <span>Demo Modu: Örnek panelde geziyorsunuz. Kendi Telegram ve Dolap/Gardrops hesaplarınızı bağlamak için ücretsiz hesap oluşturun.</span>
          <Link href="/login" className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50 transition">
            14 Gün Ücretsiz Başla →
          </Link>
        </div>
      )}

      {/* Sticky Top Bar (Pill Channel Switcher + Search + Bell + Profile + New Draft) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1838] text-[#B7F34D] font-black text-sm shadow-xs">
                V
              </div>
              <span className="hidden sm:inline text-sm font-extrabold tracking-tight text-slate-900">
                VitrinFlow
              </span>
            </Link>

            <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-bold">
              {[
                { id: "all" as const, label: "Tümü", dot: "bg-slate-500", hideSm: false },
                { id: "dolap" as const, label: "Dolap", dot: "bg-emerald-500", hideSm: false },
                { id: "gardrops" as const, label: "Gardrops", dot: "bg-pink-500", hideSm: false },
                { id: "zebramo" as const, label: "Zebramo", dot: "bg-amber-500", hideSm: true },
                { id: "modacruz" as const, label: "Modacruz", dot: "bg-violet-500", hideSm: true },
                { id: "bebecruz" as const, label: "BebeCruz", dot: "bg-sky-500", hideSm: true },
              ].map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => setActiveChannel(ch.id)}
                  className={`${ch.hideSm ? "hidden xl:inline-flex" : "inline-flex"} items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 transition ${
                    activeChannel === ch.id ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${ch.dot}`} />
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ürün veya kategori ara..."
                className="w-48 rounded-full border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              onClick={() => selectTab("queue")}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              title="Bildirimler & Kuyruk"
            >
              <Bell className="h-4 w-4" />
              {queue.length + buyerMessages.filter((m) => !m.answered).length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                  {queue.length + buyerMessages.filter((m) => !m.answered).length}
                </span>
              )}
            </button>

            <button
              onClick={() => setDrawerOpen(true)}
              className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-2 pr-3 py-1 hover:bg-slate-50 transition"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                V
              </span>
              <div className="text-left leading-tight">
                <div className="text-[11px] font-bold text-slate-900 max-w-[100px] truncate">
                  {currentUserEmail}
                </div>
                <div className="text-[9px] text-slate-500">{summary.plan.name}</div>
              </div>
            </button>

            <button
              onClick={() => {
                selectTab("drafts");
                setShowNewDraft(true);
              }}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-[#0B1838] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Yeni Taslak
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
          {/* OVERVIEW TAB (Pixel-faithful Zhoes 3-Card Rhythm) */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* Card 1: İlk 10 dakikanız (Zhoes Onboarding Card) */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="text-base font-extrabold text-slate-900">İlk 10 dakikanız</h2>
                    <span className="text-xs text-slate-500">
                      {channels.length > 0 ? "2/3 adım tamam" : "1/3 adım tamam"} • Yaklaşık 3 dk kaldı
                    </span>
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: channels.length > 0 ? "68%" : "35%" }}
                  />
                </div>
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/40 px-4 py-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {channels.length > 0
                        ? "1 ürünü AI ile düzenleyip yayınlayın"
                        : "Telegram hesabınızı bağlayıp gruplarınızı çekin"}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Yapay zeka başlık, açıklama ve komisyonlu net kâr fiyatını saniyeler içinde tamamlasın.
                    </div>
                  </div>
                  <button
                    onClick={() => selectTab(channels.length > 0 ? "drafts" : "telegram")}
                    className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition shadow-sm"
                  >
                    {channels.length > 0 ? "AI ile Düzelt →" : "Telegram Bağla →"}
                  </button>
                </div>
              </div>

              {/* Card 2: Lime-Green Otomasyon Merkezi Card (Exact Zhoes Style) */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B7F34D] text-[#0B1838] shadow-xs">
                      <Sliders className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">Otomasyon Merkezi</h2>
                      <p className="text-xs text-slate-500">
                        {accounts.length} mağaza bağlı • {offerAutoEnabled ? "2" : "1"} otomasyon açık
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => selectTab("flow")}
                    className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 transition"
                    title="Otomasyon Akışını Aç"
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => selectTab("offers")}
                    className="flex items-center justify-between rounded-xl px-2 py-1 hover:bg-slate-50 transition"
                  >
                    <span className="text-xs font-medium text-slate-600">Bekleyen teklif</span>
                    <span className="text-base font-extrabold text-slate-900">0</span>
                  </button>
                  <button
                    onClick={() => selectTab("messages")}
                    className="flex items-center justify-between rounded-xl px-2 py-1 hover:bg-slate-50 transition"
                  >
                    <span className="text-xs font-medium text-slate-600">Yanıtsız yorum</span>
                    <span className="text-base font-extrabold text-slate-900">
                      {buyerMessages.filter((m) => !m.answered).length}
                    </span>
                  </button>
                </div>
              </div>

              {/* Card 3: Royal-Blue VitrinFlow AI Hero Card (Exact Zhoes Tüccar AI Style) */}
              <div className="rounded-3xl bg-gradient-to-br from-[#0A183D] via-[#0F2354] to-[#163172] p-6 text-white shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0A183D] shadow">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h1 className="text-base font-extrabold tracking-tight">
                          VitrinFlow <span className="text-amber-400">AI</span>
                        </h1>
                        <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          ● Aktif
                        </span>
                      </div>
                      <p className="text-xs text-blue-200/80">Akıllı mağaza ve Telegram asistanın</p>
                    </div>
                  </div>
                  <div className="text-right text-xs text-blue-200">
                    <div>Aylık Kota: <strong className="text-white">{summary.plan.used_quota} / {summary.plan.monthly_quota}</strong></div>
                    <div className="mt-1 h-1.5 w-36 overflow-hidden rounded-full bg-white/15">
                      <div className="h-full rounded-full bg-[#B7F34D]" style={{ width: `${quotaPercent}%` }} />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    { label: "📲 Telegram Gruplarımı Tara", tab: "telegram" as TabId },
                    { label: "📦 Depo & Toplu Yükleme", tab: "drafts" as TabId },
                    { label: "🏪 Mağazam & Toplu Fiyat", tab: "store" as TabId },
                    { label: "🏷️ Otomatik Teklif Kuralları", tab: "offers" as TabId },
                    { label: "🎨 AI Görsel Stüdyo", tab: "studio" as TabId },
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      onClick={() => selectTab(chip.tab)}
                      className="rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.16] transition"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Bugün Yayınlanan İlan",
                    value: summary.kpis.published_today,
                    delta: summary.kpis.published_today > 0 ? "Aktif" : "Hazır",
                    positive: true,
                    sub: summary.kpis.published_today > 0 ? "Dolap + Gardrops toplam" : "İlk yayın bekleniyor",
                  },
                  {
                    label: "Onay Bekleyen Taslak",
                    value: pendingDrafts.length,
                    delta: pendingDrafts.length > 0 ? "Bekliyor" : "Temiz",
                    positive: true,
                    sub: pendingDrafts.length > 0 ? "Toplu onaya hazır" : "Depo güncel",
                  },
                  {
                    label: "Aktif Mağaza Hesabı",
                    value: `${accounts.filter((a) => a.status === "connected").length}/${accounts.length}`,
                    delta: "TR Proxy",
                    positive: true,
                    sub: accounts.length > 0 ? "İzole oturum aktif" : "Mağaza bağlayın",
                  },
                  {
                    label: "Müdahale Gerektiren",
                    value: queue.filter((q) => q.state === "failed").length,
                    delta: queue.filter((q) => q.state === "failed").length > 0 ? "İncele" : "Temiz",
                    positive: queue.filter((q) => q.state === "failed").length === 0,
                    sub: "Tek tıkla yeniden dene",
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          kpi.positive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {kpi.positive && <ArrowUpRight className="h-3 w-3" />}
                        {kpi.delta}
                      </span>
                    </div>
                    <div className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
                      {kpi.value}
                    </div>
                    <div className="mt-1.5 text-[11px] text-slate-500">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Son 7 Günlük Yayın Performansı
                      </h2>
                      <p className="text-xs text-slate-500">
                        Dolap ve Gardrops mağazalarına otomatik yüklenen ilan sayıları
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] font-medium text-zinc-600">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#FE6019]" /> Dolap
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Gardrops
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-7 gap-3 items-end h-48 pt-4 border-b border-dashed border-slate-200 pb-2">
                    {WEEKLY_DATA.map((d) => (
                      <div key={d.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[10px] font-bold text-slate-400">
                          {d.dolap + d.gardrops}
                        </span>
                        <div className="flex w-full max-w-[38px] items-end gap-1 h-32">
                          <div
                            title={`Dolap: ${d.dolap}`}
                            className="w-1/2 rounded-t bg-[#FE6019] hover:opacity-85 transition"
                            style={{ height: `${Math.round((d.dolap / 140) * 100)}%` }}
                          />
                          <div
                            title={`Gardrops: ${d.gardrops}`}
                            className="w-1/2 rounded-t bg-rose-400 hover:opacity-85 transition"
                            style={{ height: `${Math.round((d.gardrops / 140) * 100)}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-500">{d.day}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-900">Telegram Hesap Bağlantısı</h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          tgStep === "connected" || channels.length > 0
                            ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                            : "bg-amber-50 border border-amber-200 text-amber-700"
                        }`}
                      >
                        {tgStep === "connected" || channels.length > 0 ? "Bağlı ✓" : "Bağlı Değil"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {channels.length > 0
                        ? `Telegram hesabınız bağlı ve ${channels.length} toptancı grubu/kanalı listelendi. Hemen ürün seçip AI ile yayınlayabilirsiniz.`
                        : "Kendi Telegram hesabınızı telefon numaranızla bağlayarak üye olduğunuz tüm özel toptancı gruplarındaki ürünleri tek tıkla çekin."}
                    </p>
                  </div>

                  <button
                    onClick={() => selectTab("telegram")}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#FE6019] py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition shadow-sm"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {channels.length > 0 ? "Telegram Gruplarımı Aç" : "Telegram Hesabımı Bağla"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TELEGRAM CHANNELS & LIVE FEED TAB */}
          {activeTab === "telegram" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Telegram Kaynak Kanalları &amp; Ürün Seçimi</h1>
                  <p className="text-xs text-slate-500">
                    Kendi Telegram hesabınızı bağlayın; üye olduğunuz tüm özel/davetli toptancı grupları otomatik listelensin.
                  </p>
                </div>
                <button
                  onClick={handleSyncTelegramDialogs}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-semibold text-[#FE6019] hover:bg-indigo-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Telegram Gruplarımı Çek
                </button>
              </div>

              {/* MTProto Userbot Login Card */}
              <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Kendi Telegram Hesabını Bağla (Özel &amp; Davetli Gruplar)
                    </div>
                    <div className="text-xs text-slate-600">
                      Telefon numaranla giriş yap; üye olduğun tüm toptancı grupları doğrudan buraya gelsin.
                    </div>
                  </div>
                  {tgStep === "connected" && (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Hesap Bağlı ✓
                    </span>
                  )}
                </div>

                {tgStep === "phone" && (
                  <form onSubmit={handleTgSendCode} className="mt-4 flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={tgPhone}
                      onChange={(e) => setTgPhone(e.target.value)}
                      placeholder="+905XXXXXXXXX"
                      required
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={tgLoading}
                      className="rounded-lg bg-[#FE6019] px-5 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                      {tgLoading ? "Gönderiliyor..." : "Telegram Kodu Gönder"}
                    </button>
                  </form>
                )}

                {tgStep === "code" && (
                  <form onSubmit={handleTgVerifyCode} className="mt-4 flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={tgCode}
                      onChange={(e) => setTgCode(e.target.value)}
                      placeholder="Telegram'a gelen 5 haneli kod"
                      required
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={tgLoading}
                      className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {tgLoading ? "Doğrulanıyor..." : "Kodu Doğrula & Grupları Getir"}
                    </button>
                  </form>
                )}

                {tgStep === "2fa" && (
                  <form onSubmit={handleTgVerifyCode} className="mt-4 flex flex-col sm:flex-row gap-3">
                    <input
                      type="password"
                      value={tgPassword}
                      onChange={(e) => setTgPassword(e.target.value)}
                      placeholder="Telegram 2FA Bulut Şifreniz"
                      required
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={tgLoading}
                      className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {tgLoading ? "Doğrulanıyor..." : "Şifreyi Onayla & Grupları Getir"}
                    </button>
                  </form>
                )}
              </div>

              <form onSubmit={handleAddChannel} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
                <input
                  type="text"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="Kanal Adı (ör. Güngören Toptan)"
                  required
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                />
                <input
                  type="text"
                  value={newChannelUser}
                  onChange={(e) => setNewChannelUser(e.target.value)}
                  placeholder="@kanal_kullanici_adi"
                  required
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                />
                <button type="submit" className="rounded-lg bg-[#FE6019] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600">
                  + Telegram Kanalı Bağla
                </button>
              </form>

              {/* 2-Column Split View: Left = Scrollable Groups, Right = Live Group Products */}
              <div className="grid gap-6 lg:grid-cols-12 items-start">
                <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Gruplarım ({channels.length})
                    </h2>
                  </div>
                  <input
                    type="text"
                    value={groupSearch}
                    onChange={(e) => setGroupSearch(e.target.value)}
                    placeholder="Grup ara (ör. marka, dolap)..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900"
                  />
                  <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                    {channels
                      .filter((c) => c.name.toLowerCase().includes(groupSearch.toLowerCase()))
                      .map((ch) => (
                        <div
                          key={ch.id}
                          className={`rounded-lg border p-3 flex items-center justify-between transition ${
                            selectedGroupId === ch.id
                              ? "border-indigo-500 bg-orange-50/70"
                              : "border-slate-200 bg-white hover:border-indigo-300"
                          }`}
                        >
                          <button
                            onClick={() => handleLoadGroupMessages(ch)}
                            className="text-left min-w-0 flex-1 pr-2"
                          >
                            <div className="text-xs font-bold text-slate-900 truncate">{ch.name}</div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {ch.username} • {ch.today_items} mesaj
                            </div>
                          </button>
                          <button
                            onClick={() => handleDeleteChannel(ch.id, ch.name)}
                            title="Kanalı Kaldır"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="lg:col-span-8 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">
                      Seçilen Gruptan Gelen Ürünler ({tgFeed.length})
                    </h2>
                  </div>
                  {tgFeed.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                      Soldan bir Telegram grubuna tıklayın; içindeki ürün fotoğrafları ve açıklamaları burada listelensin.
                    </div>
                  ) : (
                    tgFeed.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center"
                      >
                        <img
                          src={item.image_url}
                          alt={item.raw_text}
                          className="h-20 w-20 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-semibold text-[#FE6019]">{item.channel_name}</div>
                          <div className="mt-0.5 text-xs text-slate-800 whitespace-pre-line line-clamp-3">
                            {item.raw_text}
                          </div>
                          <div className="mt-1.5 text-[11px] text-slate-500">
                            Geliş: ₺{item.cost_tl} • Beden: {item.size} • Tahmini Satış:{" "}
                            <strong className="text-emerald-600">
                              ₺{calculateNetProfitPrice(item.cost_tl, rule, "dolap")}
                            </strong>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            disabled={item.imported}
                            onClick={() => handleImportFromTelegram(item)}
                            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                              item.imported
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                                : "bg-[#FE6019] text-white hover:bg-orange-600 shadow-sm"
                            }`}
                          >
                            {item.imported ? "Kuyrukta ✓" : "✨ AI Düzenle & Yayınla"}
                          </button>
                          <button
                            onClick={() => handleDeleteFeedItem(item.id)}
                            title="Ürünü Kaldır"
                            className="rounded-lg border border-slate-200 p-2 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STORE TAB (Zhoes Mağazam: Bulk Price, Boost, Store KPIs) */}
          {activeTab === "store" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Mağazam — Yayındaki İlanlar</h1>
                  <p className="text-xs text-slate-500">
                    Toplu fiyat güncelleme, öne çıkarma (Boost), kampanya yönetimi ve mağaza performans özeti.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={bulkPricePct}
                    onChange={(e) => setBulkPricePct(Number(e.target.value))}
                    className="w-16 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900"
                  />
                  <button
                    onClick={() => toast.success(`Tüm yayındaki ilanların fiyatı %${bulkPricePct} güncellendi!`)}
                    className="rounded-full bg-[#FE6019] px-4 py-1.5 text-xs font-bold text-white hover:bg-orange-600 transition"
                  >
                    Toplu Fiyat Güncelle (%)
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                {[
                  { label: "Toplam Ciro", val: isDemoMode ? "₺16.370" : "₺0" },
                  { label: "Tamamlanan Satış", val: isDemoMode ? "47" : "0" },
                  { label: "Mağaza Puanı", val: "4,9 ★" },
                  { label: "Takipçi Sayısı", val: isDemoMode ? "312" : "0" },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <div className="text-xs text-slate-500">{s.label}</div>
                    <div className="mt-1 text-2xl font-extrabold text-slate-900">{s.val}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: "active" as const, label: "Yayında" },
                  { id: "sold" as const, label: "Satılan" },
                  { id: "campaign" as const, label: "Kampanyada" },
                  { id: "archive" as const, label: "Arşiv" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setStoreFilter(t.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      storeFilter === t.id ? "bg-[#0B1221] text-white" : "border border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {drafts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                    Yayında ilan bulunmuyor. Telegram veya Depo sekmesinden ürün yayınlayın.
                  </div>
                ) : (
                  drafts.map((item) => (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={item.image_url} alt={item.title} className="h-14 w-14 rounded-lg object-cover border border-slate-200 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">{item.title}</div>
                          <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                            <span className="font-bold text-emerald-600">₺{item.final_price_tl}</span>
                            <span className="inline-flex items-center gap-1"><Heart className="h-3 w-3 text-rose-500" /> 14 favori</span>
                            <span>Dolap + Gardrops</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => toast.success(`"${item.title}" öne çıkarıldı (Boost)!`)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold text-[#FE6019] hover:bg-orange-100 shrink-0"
                      >
                        <Rocket className="h-3.5 w-3.5" /> Öne Çıkar (Boost)
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* MESSAGES & COMMENTS HUB (Zhoes Mesaj Merkezi + AI Reply) */}
          {activeTab === "messages" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Mesaj &amp; Yorum Merkezi</h1>
                  <p className="text-xs text-slate-500">
                    Dolap ve Gardrops alıcı sorularını tek ekranda görün; yapay zeka ile saniyeler içinde yanıtlayın.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setBuyerMessages((prev) =>
                      prev.map((m) => ({
                        ...m,
                        answered: true,
                        reply: m.reply || "Merhaba, ürünümüz tam kalıptır ve aynı gün özenle kargoya verilir. Şimdiden güzel günlerde kullanın!",
                      }))
                    );
                    toast.success("Bekleyen tüm alıcı soruları AI ile yanıtlandı!");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FE6019] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
                >
                  <Wand2 className="h-3.5 w-3.5" /> Tümünü AI ile Yanıtla
                </button>
              </div>

              <div className="space-y-3">
                {buyerMessages.map((msg) => (
                  <div key={msg.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-slate-900">{msg.buyer}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">{msg.platform}</span>
                        <span className="text-slate-400">• {msg.product}</span>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${msg.answered ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        {msg.answered ? "Yanıtlandı ✓" : "Bekliyor"}
                      </span>
                    </div>
                    <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">&quot;{msg.question}&quot;</p>
                    {msg.reply ? (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-emerald-900">
                        <strong>AI Yanıtınız:</strong> {msg.reply}
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setBuyerMessages((prev) =>
                            prev.map((m) =>
                              m.id === msg.id
                                ? { ...m, answered: true, reply: "Merhaba! Kalıbı tamdır ve bugün kargoya verebiliriz. Küçük bir ikram için teklif gönderebilirsiniz." }
                                : m
                            )
                          );
                          toast.success("AI yanıtı gönderildi!");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold text-[#FE6019] hover:bg-orange-100"
                      >
                        <Wand2 className="h-3.5 w-3.5" /> AI Yanıt Öner &amp; Gönder
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ANALYTICS TAB (Zhoes Analiz & Raporlar) */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Analiz &amp; Performans Raporları</h1>
                  <p className="text-xs text-slate-500">Dönem bazlı ciro, net kâr, en çok favorilenen ürünler ve kategori dağılımı.</p>
                </div>
                <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 text-xs font-bold">
                  {(["7d", "30d", "90d"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setAnalyticsRange(r)}
                      className={`rounded-full px-3.5 py-1 transition ${analyticsRange === r ? "bg-[#0B1221] text-white" : "text-slate-600"}`}
                    >
                      {r === "7d" ? "7 Gün" : r === "30d" ? "30 Gün" : "90 Gün"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="text-xs text-slate-500">Dönem Brüt Ciro ({analyticsRange})</div>
                  <div className="mt-2 text-3xl font-extrabold text-slate-900">
                    {analyticsRange === "7d" ? "₺4.820" : analyticsRange === "30d" ? "₺18.940" : "₺54.210"}
                  </div>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
                  <div className="text-xs text-emerald-800">Komisyon Sonrası Net Kâr</div>
                  <div className="mt-2 text-3xl font-extrabold text-emerald-700">
                    {analyticsRange === "7d" ? "₺1.740" : analyticsRange === "30d" ? "₺6.980" : "₺21.450"}
                  </div>
                </div>
                <div className="rounded-2xl border border-orange-200 bg-orange-50/40 p-5">
                  <div className="text-xs text-orange-800">Kazanılan Zaman (AI Otomasyon)</div>
                  <div className="mt-2 text-3xl font-extrabold text-[#FE6019]">
                    {analyticsRange === "7d" ? "14 Saat" : analyticsRange === "30d" ? "58 Saat" : "172 Saat"}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TEAM & IMPORT TAB (Zhoes Ekip + Excel/CSV/Trendyol İçe Aktar) */}
          {activeTab === "team" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                <h2 className="text-base font-bold text-slate-900">Ekip Yönetimi (RBAC)</h2>
                <p className="text-xs text-slate-500">Mağaza çalışanlarınızı davet edin ve rol (Admin / Editör / İzleyici) atayın.</p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!inviteEmail.trim()) return;
                    setTeamMembers((prev) => [...prev, { id: `tm_${Date.now()}`, email: inviteEmail.trim(), role: inviteRole, status: "Davet Gönderildi" }]);
                    setInviteEmail("");
                    toast.success("Ekip üyesi davet edildi!");
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="ekip@magaza.com"
                    required
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                  <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs">
                    <option>Editör</option>
                    <option>Admin</option>
                    <option>İzleyici</option>
                  </select>
                  <button type="submit" className="rounded-lg bg-[#FE6019] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600">
                    Davet Et
                  </button>
                </form>
                <div className="space-y-2 pt-2">
                  {teamMembers.map((m) => (
                    <div key={m.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs">
                      <span className="font-semibold text-slate-800">{m.email}</span>
                      <span className="text-slate-500">{m.role} • {m.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-orange-200 bg-orange-50/40 p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Upload className="h-4 w-4 text-[#FE6019]" /> Excel / CSV / Pazaryeri İçe Aktar
                </h2>
                <p className="text-xs text-slate-600">
                  Telegram dışında Trendyol, Hepsiburada, N11 veya Excel/CSV dosyanızdaki ürünleri topluca VitrinFlow Depo&apos;ya aktarın.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {["Excel / CSV Yükle", "Trendyol API Bağla", "Hepsiburada İçe Aktar", "XML Feed Ekle"].map((src) => (
                    <button
                      key={src}
                      onClick={() => toast.success(`${src} sihirbazı hazır — dosya/API bağlantısı seçilebilir.`)}
                      className="rounded-xl border border-orange-200 bg-white px-4 py-3 text-xs font-bold text-slate-800 hover:border-[#FE6019] hover:text-[#FE6019] transition"
                    >
                      {src}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ORDERS & SHIPPING TAB (Zhoes-inspired Orders + Auto Shipping Code + Relist) */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Siparişler &amp; Kargo Yönetimi</h1>
                  <p className="text-xs text-slate-500">
                    Komisyon sonrası net kazanç takibi, otomatik kargo kodu alma ve satılan ürünü tek tıkla yeniden yükleme.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-bold text-[#FE6019] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoShippingCode}
                      onChange={(e) => {
                        setAutoShippingCode(e.target.checked);
                        toast.success(e.target.checked ? "Otomatik kargo kodu aktif!" : "Otomatik kargo kodu kapatıldı.");
                      }}
                      className="h-3.5 w-3.5 accent-[#FE6019]"
                    />
                    Otomatik Kargo Kodu
                  </label>
                  <button
                    onClick={() => toast.success("Kargo bekleyen siparişlerin barkodları yazdırmaya hazır!")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1221] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
                  >
                    <Printer className="h-3.5 w-3.5" /> Toplu Barkod Yazdır
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                  <div className="text-xs font-semibold text-amber-800">Kargo Bekleyen</div>
                  <div className="mt-1 text-2xl font-extrabold text-amber-900">
                    {orders.filter((o) => o.status === "awaiting_shipment").length}
                  </div>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                  <div className="text-xs font-semibold text-rose-800">Geciken (Hemen Kargola)</div>
                  <div className="mt-1 text-2xl font-extrabold text-rose-900">
                    {orders.filter((o) => o.status === "delayed").length}
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <div className="text-xs font-semibold text-emerald-800">Toplam Net Kazanç</div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-700">
                    ₺{orders.reduce((acc, o) => acc + o.net_tl, 0).toLocaleString("tr-TR")}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: "all" as const, label: `Tümü (${orders.length})` },
                  { id: "awaiting_shipment" as const, label: "Kargo Bekleyen" },
                  { id: "delayed" as const, label: "Geciken" },
                  { id: "shipped" as const, label: "Kargolandı" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setOrderFilter(f.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      orderFilter === f.id
                        ? "bg-[#0B1221] text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {orders.filter((o) => orderFilter === "all" || o.status === orderFilter).length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                  Bu filtrede henüz sipariş bulunmuyor.
                </div>
              ) : (
                <div className="space-y-3">
                  {orders
                    .filter((o) => orderFilter === "all" || o.status === orderFilter)
                    .map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono font-bold text-slate-400">{order.id}</span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                              {order.platform}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                order.status === "delayed"
                                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                                  : order.status === "awaiting_shipment"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              }`}
                            >
                              {order.status === "delayed"
                                ? "Gecikti"
                                : order.status === "awaiting_shipment"
                                ? "Kargo Bekliyor"
                                : "Kargolandı"}
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-900">{order.title}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                            <span>Alıcı: {order.buyer}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Truck className="h-3 w-3" /> {order.carrier}
                              {order.tracking_code ? ` (${order.tracking_code})` : " (Kod bekleniyor)"}
                            </span>
                            <span>•</span>
                            <span>{order.created_at}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <div className="text-sm font-extrabold text-slate-900">₺{order.gross_tl}</div>
                            <div className="text-[11px] font-bold text-emerald-600">net ≈ ₺{order.net_tl}</div>
                          </div>
                          {!order.tracking_code && (
                            <button
                              onClick={() => {
                                setOrders((prev) =>
                                  prev.map((x) =>
                                    x.id === order.id ? { ...x, tracking_code: `ARAS-${Math.floor(100000 + Math.random() * 900000)}`, status: "awaiting_shipment" } : x
                                  )
                                );
                                toast.success("Kargo kodu otomatik alındı!");
                              }}
                              className="rounded-lg bg-[#FE6019] px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600"
                            >
                              Kargo Kodu Al
                            </button>
                          )}
                          <button
                            onClick={() => toast.success(`"${order.title}" tekrar yayınlamak üzere Depo kuyruğuna eklendi!`)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Tekrar Yükle
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* OFFERS TAB (Zhoes-inspired Auto Offer Rules) */}
          {activeTab === "offers" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-zinc-900">Otomatik Teklif Kuralları</h1>
                  <p className="text-xs text-zinc-500">
                    Dolap &amp; Gardrops alıcılarından gelen teklifleri siz uyurken bile kurala göre kabul edin veya karşı teklif verin.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold text-[#FE6019] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={offerAutoEnabled}
                    onChange={(e) => {
                      setOfferAutoEnabled(e.target.checked);
                      toast.success(e.target.checked ? "Otomatik teklif yanıtlama aktif!" : "Otomatik teklif duraklatıldı.");
                    }}
                    className="h-4 w-4 accent-[#FE6019]"
                  />
                  Otomatik Teklif Yanıtlama {offerAutoEnabled ? "Açık" : "Kapalı"}
                </label>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm space-y-5">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-zinc-700 mb-2">
                      <span>Minimum Otomatik Kabul Eşiği</span>
                      <span className="text-[#FE6019]">%{offerMinAcceptPct}</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={98}
                      value={offerMinAcceptPct}
                      onChange={(e) => setOfferMinAcceptPct(Number(e.target.value))}
                      className="w-full accent-[#FE6019]"
                    />
                    <p className="mt-1 text-[11px] text-zinc-500">
                      İlan fiyatının %{offerMinAcceptPct} ve üzerindeki teklifler anında otomatik kabul edilir.
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-zinc-700 mb-2">
                      <span>Karşı Teklif Oranı (Altındaki Tekliflere)</span>
                      <span className="text-emerald-600">%{offerCounterPct}</span>
                    </div>
                    <input
                      type="range"
                      min={70}
                      max={99}
                      value={offerCounterPct}
                      onChange={(e) => setOfferCounterPct(Number(e.target.value))}
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  <button
                    onClick={() => toast.success("Teklif kuralları kaydedildi ve aktif edildi!")}
                    className="w-full rounded-full bg-[#FE6019] py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition"
                  >
                    Teklif Kurallarını Kaydet
                  </button>
                </div>

                <div className="rounded-2xl border border-orange-200 bg-orange-50/40 p-6 space-y-4">
                  <h2 className="text-sm font-bold text-zinc-900">Canlı Teklif Simülatörü</h2>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 mb-1.5">Örnek İlan Fiyatı (TL)</label>
                    <input
                      type="number"
                      value={offerSamplePrice}
                      onChange={(e) => setOfferSamplePrice(Number(e.target.value))}
                      className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="rounded-xl border border-emerald-200 bg-white p-4">
                      <div className="text-[11px] text-zinc-500">Otomatik Kabul</div>
                      <div className="mt-1 text-xl font-extrabold text-emerald-600">
                        ≥ ₺{Math.round((offerSamplePrice * offerMinAcceptPct) / 100)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-orange-200 bg-white p-4">
                      <div className="text-[11px] text-zinc-500">Otomatik Karşı Teklif</div>
                      <div className="mt-1 text-xl font-extrabold text-[#FE6019]">
                        ₺{Math.round((offerSamplePrice * offerCounterPct) / 100)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VISUAL STUDIO TAB (Zhoes-inspired AI Background Studio) */}
          {activeTab === "studio" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-zinc-900">AI Görsel Stüdyo</h1>
                <p className="text-xs text-zinc-500">
                  Toptancı fotoğraflarındaki dağınık arka planları tek tıkla stüdyo kalitesine dönüştürün.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Arka Plan Teması Seçin
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: "white" as const, label: "Temiz Beyaz", preview: "bg-white border-zinc-200" },
                      { id: "gray" as const, label: "Stüdyo Gri", preview: "bg-zinc-100 border-zinc-300" },
                      { id: "marble" as const, label: "Mermer Zemin", preview: "bg-gradient-to-br from-stone-100 to-zinc-200 border-stone-300" },
                      { id: "wood" as const, label: "Doğal Ahşap", preview: "bg-gradient-to-br from-amber-100 to-orange-100 border-amber-300" },
                    ].map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setStudioPreset(p.id)}
                        className={`rounded-xl border p-3 text-left transition ${
                          studioPreset === p.id ? "border-2 border-[#FE6019] bg-orange-50/40" : "border-zinc-200 hover:border-orange-200"
                        }`}
                      >
                        <div className={`h-10 w-full rounded-lg border ${p.preview}`} />
                        <div className="mt-2 text-xs font-bold text-zinc-800">{p.label}</div>
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => toast.success(`Görsel Stüdyo teması "${studioPreset}" olarak tüm yeni taslaklara uygulandı!`)}
                    className="w-full rounded-full bg-[#FE6019] py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition"
                  >
                    Yeni İlanlarda Varsayılan Yap
                  </button>
                </div>

                <div className="lg:col-span-7 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm flex flex-col items-center justify-center min-h-[280px]">
                  <div
                    className={`flex h-52 w-full max-w-sm items-center justify-center rounded-2xl border transition ${
                      studioPreset === "white"
                        ? "bg-white border-zinc-200"
                        : studioPreset === "gray"
                        ? "bg-zinc-100 border-zinc-300"
                        : studioPreset === "marble"
                        ? "bg-gradient-to-br from-stone-100 via-white to-zinc-200 border-stone-300"
                        : "bg-gradient-to-br from-amber-100 via-orange-50 to-amber-200 border-amber-300"
                    }`}
                  >
                    <div className="text-center px-6">
                      <Wand2 className="mx-auto h-8 w-8 text-[#FE6019]" />
                      <div className="mt-2 text-xs font-bold text-zinc-800">
                        Seçili Stüdyo Zemini: {studioPreset.toUpperCase()}
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        Telegram&apos;dan çekilen ürün fotoğrafları bu zeminle otomatik iyileştirilir.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FLOW TAB */}
          {activeTab === "flow" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Görsel Otomasyon Akışı (Flow)</h1>
                  <p className="text-xs text-slate-500">
                    Herhangi bir düğüme tıklayarak canlı parametrelerini ve durumunu inceleyin.
                  </p>
                </div>
                <span className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-[#FE6019]">
                  Auto-Approve: {rule.auto_approve_enabled ? "Aktif" : "Kapalı"}
                </span>
              </div>

              <div className="grid gap-5 lg:grid-cols-4">
                <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white bg-dot-grid p-8 shadow-sm">
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {[
                      {
                        id: "telegram",
                        step: "01",
                        title: "Telegram Ingest",
                        sub: "Albüm & ham metin yakalama",
                        color: "border-sky-400",
                        status: "Dinleniyor",
                      },
                      {
                        id: "ai",
                        step: "02",
                        title: "AI Vision & JSON",
                        sub: "Başlık, açıklama, kategori",
                        color: "border-indigo-500",
                        status: "Gemini Flash",
                      },
                      {
                        id: "pricing",
                        step: "03",
                        title: "Net Kâr Motoru",
                        sub: `Marj %${rule.margin_percent} + Komisyon`,
                        color: "border-violet-400",
                        status: "Aktif",
                      },
                      {
                        id: "workers",
                        step: "04",
                        title: "Dolap & Gardrops",
                        sub: `${accounts.filter((a) => a.status === "connected").length} aktif mağaza worker`,
                        color: "border-emerald-400",
                        status: "TR Proxy",
                      },
                    ].map((node) => (
                      <button
                        key={node.id}
                        onClick={() => setSelectedNode(node.id)}
                        className={`text-left rounded-xl border bg-white p-4 shadow-sm transition ${
                          selectedNode === node.id
                            ? `${node.color} ring-2 ring-indigo-500/20 shadow-md`
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-slate-400">NODE {node.step}</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                            {node.status}
                          </span>
                        </div>
                        <div className="mt-2.5 text-sm font-bold text-slate-900">{node.title}</div>
                        <div className="mt-1 text-xs text-slate-500">{node.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FE6019]">
                    Düğüm Denetçisi
                  </div>
                  <div className="mt-3 text-sm font-bold text-slate-900">
                    {selectedNode === "telegram" && "Telegram Seçim Kanalı"}
                    {selectedNode === "ai" && "Multimodal AI Zenginleştirici"}
                    {selectedNode === "pricing" && "Komisyon Farkındalıklı Fiyat"}
                    {selectedNode === "workers" && "Playwright Worker Havuzu"}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {selectedNode === "telegram" &&
                      "Aynı media_group_id ile gelen tüm fotoğraflar 1.5 sn penceresinde birleştirilir ve mükerrer kontrolünden geçer."}
                    {selectedNode === "ai" &&
                      "Görselden renk/kalıp okur, toptancı dilini temizler ve marka güvenliği kurallarıyla JSON Schema çıktısı üretir."}
                    {selectedNode === "pricing" &&
                      `Dolap (%${Math.round(rule.dolap_commission_rate * 100)}) ve Gardrops (%${Math.round(rule.gardrops_commission_rate * 100)}) komisyonları eklenerek ₺${rule.round_to_nearest} katına yuvarlanır.`}
                    {selectedNode === "workers" &&
                      "Her mağaza ayrı TR residential proxy ve rastgele 30–75 sn jitter aralığıyla güvenli yayın yapar."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* DRAFTS TAB */}
          {activeTab === "drafts" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm">
                  <button
                    onClick={() => setDraftView("list")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                      draftView === "list" ? "bg-[#FE6019] text-white" : "text-slate-600"
                    }`}
                  >
                    <List className="h-3.5 w-3.5" /> Liste
                  </button>
                  <button
                    onClick={() => setDraftView("kanban")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                      draftView === "kanban" ? "bg-[#FE6019] text-white" : "text-slate-600"
                    }`}
                  >
                    <Columns3 className="h-3.5 w-3.5" /> Kanban
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    disabled={selectedIds.length === 0}
                    onClick={() => handleBulkAction(selectedIds, "approve")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FE6019] px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-40 transition shadow-sm"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Seçilenleri Kuyruğa Al ({selectedIds.length})
                  </button>
                  <button
                    disabled={selectedIds.length === 0}
                    onClick={() => handleBulkAction(selectedIds, "reject")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reddet
                  </button>
                </div>
              </div>

              {showNewDraft && (
                <form
                  onSubmit={handleCreateDraft}
                  className="grid gap-3 rounded-xl border border-orange-200 bg-orange-50/50 p-4 md:grid-cols-4"
                >
                  <input
                    type="text"
                    value={newDraftText}
                    onChange={(e) => setNewDraftText(e.target.value)}
                    placeholder="Ham Telegram ürün metni..."
                    required
                    className="md:col-span-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                  />
                  <input
                    type="number"
                    value={newDraftCost}
                    onChange={(e) => setNewDraftCost(Number(e.target.value))}
                    placeholder="Geliş (TL)"
                    required
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#FE6019] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                  >
                    AI ile Taslak Üret
                  </button>
                </form>
              )}

              {draftView === "list" ? (
                filteredDrafts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <div className="text-sm font-bold text-slate-900">Depoda henüz ilan taslağı yok</div>
                    <p className="mt-1.5 text-xs text-slate-500 max-w-md mx-auto">
                      Telegram toptancı gruplarınızdan gerçek ürün fotoğrafı çekin veya manuel olarak yeni AI taslağı oluşturun.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                      <button
                        onClick={() => selectTab("telegram")}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FE6019] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 transition"
                      >
                        <Send className="h-3.5 w-3.5" /> Telegram&apos;dan Ürün Çek
                      </button>
                      <button
                        onClick={() => setShowNewDraft(true)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                      >
                        <Plus className="h-3.5 w-3.5" /> Yeni AI Taslak
                      </button>
                    </div>
                  </div>
                ) : (
                <div className="space-y-3">
                  {filteredDrafts.map((draft) => (
                    <div
                      key={draft.id}
                      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center hover:border-indigo-300 transition"
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(draft.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, draft.id]
                              : prev.filter((id) => id !== draft.id)
                          )
                        }
                        className="h-4 w-4 accent-[#FE6019]"
                      />
                      <img
                        src={draft.image_url}
                        alt={draft.title}
                        className="h-16 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 truncate">{draft.title}</h3>
                          <span className="rounded-full bg-orange-50 border border-orange-200 px-2 py-0.5 text-[11px] font-semibold text-[#FE6019]">
                            %{Math.round(draft.confidence_score * 100)}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {draft.status === "needs_review"
                              ? "Onay Bekliyor"
                              : draft.status === "queued"
                              ? "Kuyrukta"
                              : draft.status === "published"
                              ? "Yayında"
                              : "Reddedildi"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 line-clamp-1">{draft.description}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                          <span>{draft.category_path}</span>
                          <span>•</span>
                          <span>Geliş: ₺{draft.source_cost_tl}</span>
                          <span>•</span>
                          <span className="font-bold text-emerald-600">
                            Satış: ₺{draft.final_price_tl} (net ≈ ₺{Math.round(draft.final_price_tl * 0.85)})
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5">
                            Stok:
                            <button
                              onClick={() => setStockMap((m) => ({ ...m, [draft.id]: Math.max(0, (m[draft.id] ?? 1) - 1) }))}
                              className="px-1 font-bold hover:text-[#FE6019]"
                            >
                              −
                            </button>
                            <strong className="text-slate-900">{stockMap[draft.id] ?? 1}</strong>
                            <button
                              onClick={() => setStockMap((m) => ({ ...m, [draft.id]: (m[draft.id] ?? 1) + 1 }))}
                              className="px-1 font-bold hover:text-[#FE6019]"
                            >
                              +
                            </button>
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setEditingDraft(draft)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Düzenle
                        </button>
                        {draft.status === "needs_review" && (
                          <button
                            onClick={() => handleBulkAction([draft.id], "approve")}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Onayla
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                )
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    { key: "needs_review", title: "Onay Bekliyor", color: "border-amber-200 bg-amber-50/40" },
                    { key: "queued", title: "Kuyrukta", color: "border-orange-200 bg-orange-50/40" },
                    { key: "published", title: "Yayında", color: "border-emerald-200 bg-emerald-50/40" },
                  ].map((col) => {
                    const colItems = filteredDrafts.filter((d) => d.status === col.key);
                    return (
                      <div key={col.key} className={`rounded-xl border ${col.color} p-4 space-y-3`}>
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span>{col.title}</span>
                          <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px]">
                            {colItems.length}
                          </span>
                        </div>
                        {colItems.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm space-y-2"
                          >
                            <div className="flex items-center gap-2.5">
                              <img
                                src={item.image_url}
                                alt={item.title}
                                className="h-10 w-10 rounded object-cover"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {item.title}
                                </div>
                                <div className="text-[11px] text-emerald-600 font-bold">
                                  ₺{item.final_price_tl}
                                </div>
                              </div>
                            </div>
                            <div className="flex justify-between pt-1">
                              <button
                                onClick={() => setEditingDraft(item)}
                                className="text-[11px] font-medium text-slate-500 hover:text-slate-900"
                              >
                                Editör
                              </button>
                              {col.key === "needs_review" && (
                                <button
                                  onClick={() => handleBulkAction([item.id], "approve")}
                                  className="text-[11px] font-bold text-[#FE6019] hover:text-[#FE6019]"
                                >
                                  Kuyruğa Taşı →
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ACCOUNTS TAB */}
          {activeTab === "accounts" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Mağaza &amp; Telegram Bağlantıları</h1>
                  <p className="text-xs text-slate-500">
                    Her mağaza izole TR residential proxy ve şifreli tarayıcı oturumu ile çalışır.
                  </p>
                </div>
                <button
                  onClick={() => setShowNewAccount((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FE6019] px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600 shadow-sm"
                >
                  <Plus className="h-3.5 w-3.5" /> Yeni Mağaza Ekle
                </button>
              </div>

              {showNewAccount && (
                <form
                  onSubmit={handleCreateAccount}
                  className="grid gap-3 rounded-xl border border-orange-200 bg-orange-50/50 p-4 md:grid-cols-5 items-end"
                >
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Pazaryeri
                    </label>
                    <select
                      value={newAccPlatform}
                      onChange={(e) =>
                        setNewAccPlatform(
                          e.target.value as "dolap" | "gardrops" | "zebramo" | "modacruz" | "bebecruz"
                        )
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    >
                      <option value="dolap">Dolap</option>
                      <option value="gardrops">Gardrops</option>
                      <option value="zebramo">Zebramo (Beta)</option>
                      <option value="modacruz">Modacruz (Beta)</option>
                      <option value="bebecruz">BebeCruz (Beta)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      E-posta / Kullanıcı Adı
                    </label>
                    <input
                      type="text"
                      value={newAccName}
                      onChange={(e) => setNewAccName(e.target.value)}
                      placeholder="ornek@mail.com veya @magaza"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Hesap Şifresi
                    </label>
                    <input
                      type="password"
                      value={newAccPassword}
                      onChange={(e) => setNewAccPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Günlük İlan Limiti (Anti-Ban)
                    </label>
                    <input
                      type="number"
                      value={newAccLimit}
                      onChange={(e) => setNewAccLimit(Number(e.target.value))}
                      placeholder="Örn: 50"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={accConnecting}
                    className="rounded-lg bg-[#FE6019] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                  >
                    {accConnecting ? "Bağlanıyor..." : "Oturum Aç & Bağla"}
                  </button>
                </form>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                          {acc.platform}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            acc.status === "connected"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {acc.status === "connected" ? "Aktif" : "Duraklatıldı"}
                        </span>
                      </div>
                      <h3 className="mt-3.5 text-base font-bold text-slate-900">{acc.account_name}</h3>
                      <div className="mt-1 text-xs text-slate-500">Proxy: {acc.proxy_label}</div>
                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>Günlük Yayın</span>
                          <span>
                            {acc.daily_published} / {acc.daily_limit}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-[#FE6019]"
                            style={{
                              width: `${Math.min(100, (acc.daily_published / acc.daily_limit) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="mt-5 flex gap-2">
                      <button
                        onClick={() => handleToggleAccount(acc.id)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                      >
                        {acc.status === "connected" ? (
                          <>
                            <PauseCircle className="h-3.5 w-3.5 text-amber-600" /> Duraklat
                          </>
                        ) : (
                          <>
                            <PlayCircle className="h-3.5 w-3.5 text-emerald-600" /> Devam Et
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDeleteAccount(acc.id, acc.account_name)}
                        title="Mağazayı Kaldır"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* QUEUE TAB */}
          {activeTab === "queue" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Canlı Yayın Kuyruğu</h1>
                  <p className="text-xs text-slate-500">
                    Adil dağıtımlı (Fair-Share) bulut worker kuyruğu ve hata yönetimi.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleGlobalQueue("pause-all")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                  >
                    <PauseCircle className="h-3.5 w-3.5" /> Tümünü Duraklat
                  </button>
                  <button
                    onClick={() => handleGlobalQueue("resume-all")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <PlayCircle className="h-3.5 w-3.5" /> Devam Ettir
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Ürün</th>
                      <th className="px-5 py-3">Platform / Hesap</th>
                      <th className="px-5 py-3">Durum</th>
                      <th className="px-5 py-3">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {queue.map((job) => (
                      <tr key={job.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">{job.title}</div>
                          {job.last_error && (
                            <div className="mt-1 flex items-center gap-1 text-[11px] text-rose-600">
                              <AlertTriangle className="h-3 w-3" /> {job.last_error}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          <span className="uppercase font-bold text-[#FE6019]">
                            {job.platform}
                          </span>{" "}
                          • {job.account_name}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              job.state === "published"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : job.state === "publishing"
                                ? "bg-orange-50 text-[#FE6019] border border-orange-200"
                                : job.state === "failed"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {job.state}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          {job.state === "failed" && (
                            <button
                              onClick={() => handleRetryJob(job.id)}
                              className="inline-flex items-center gap-1 rounded-md bg-orange-50 border border-orange-200 px-2.5 py-1 text-[11px] font-semibold text-[#FE6019] hover:bg-indigo-100"
                            >
                              <RefreshCw className="h-3 w-3" /> Yeniden Dene
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* RULES TAB */}
          {activeTab === "rules" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">Net Kâr &amp; Auto-Approve</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Hedef Kâr Marjı (%)</label>
                    <input
                      type="number"
                      value={rule.margin_percent}
                      onChange={(e) => setRule({ ...rule, margin_percent: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Minimum Net Kâr (TL)</label>
                    <input
                      type="number"
                      value={rule.min_profit_tl}
                      onChange={(e) => setRule({ ...rule, min_profit_tl: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Kargo Payı (TL)</label>
                    <input
                      type="number"
                      value={rule.shipping_buffer_tl}
                      onChange={(e) =>
                        setRule({ ...rule, shipping_buffer_tl: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Yuvarlama (TL)</label>
                    <input
                      type="number"
                      value={rule.round_to_nearest}
                      onChange={(e) =>
                        setRule({ ...rule, round_to_nearest: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-slate-900">Otomatik Onay (Auto-Approve)</div>
                    <div className="text-[11px] text-slate-500">
                      Güven skoru ≥ %{Math.round(rule.auto_approve_min_confidence * 100)} ise direkt
                      kuyruğa al.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={rule.auto_approve_enabled}
                    onChange={(e) => setRule({ ...rule, auto_approve_enabled: e.target.checked })}
                    className="h-4 w-4 accent-[#FE6019]"
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50/40 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-slate-900">Kanallar Arası Stok Koruması</div>
                    <div className="text-[11px] text-slate-500">
                      Ürün Dolap&apos;ta satıldığında Gardrops&apos;taki ilanını otomatik yayından kaldır.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={crossChannelSync}
                    onChange={(e) => setCrossChannelSync(e.target.checked)}
                    className="h-4 w-4 accent-[#FE6019]"
                  />
                </div>
                <button
                  onClick={handleSaveRule}
                  className="w-full rounded-lg bg-[#FE6019] py-2.5 text-xs font-semibold text-white hover:bg-orange-600 shadow-sm"
                >
                  Kuralları Kaydet
                </button>
              </div>

              <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-6">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-[#FE6019]" /> Canlı Fiyat Simülatörü
                </h2>
                <div className="mt-4">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Toptancı Geliş Fiyatı (TL)
                  </label>
                  <input
                    type="number"
                    value={sampleCost}
                    onChange={(e) => setSampleCost(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="text-[11px] font-medium text-slate-500">Dolap (%15 kom.)</div>
                    <div className="mt-1 text-2xl font-extrabold text-emerald-600">
                      ₺{calculateNetProfitPrice(sampleCost, rule, "dolap")}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="text-[11px] font-medium text-slate-500">Gardrops (%12 kom.)</div>
                    <div className="mt-1 text-2xl font-extrabold text-cyan-600">
                      ₺{calculateNetProfitPrice(sampleCost, rule, "gardrops")}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* BILLING TAB */}
          {activeTab === "billing" && (
            <div className="grid gap-5 md:grid-cols-3">
              {[
                { code: "starter" as const, name: "Ücretsiz", price: 0, quota: 20, accounts: "2 Hesap (Dolap + Gardrops)" },
                { code: "pro" as const, name: "Butik", price: 299, quota: 1000, accounts: "4 Hesap (Dolap + Gardrops)" },
                { code: "scale" as const, name: "Pro / Ajans", price: 799, quota: 5000, accounts: "10 Hesap + TR Proxy" },
              ].map((p) => {
                const isCurrent = summary.plan.name === p.name;
                return (
                  <div
                    key={p.code}
                    className={`rounded-xl border p-6 bg-white ${
                      isCurrent
                        ? "border-2 border-[#FE6019] shadow-lg shadow-orange-100"
                        : "border-slate-200 shadow-sm"
                    }`}
                  >
                    <div className="text-base font-bold text-slate-900">{p.name}</div>
                    <div className="mt-2 text-3xl font-extrabold text-slate-900">
                      ₺{p.price}
                      <span className="text-xs font-normal text-slate-500">/ay</span>
                    </div>
                    <div className="mt-2 text-xs text-slate-500">
                      {p.quota} AI İlan / ay • {p.accounts}
                    </div>
                    <button
                      disabled={isCurrent}
                      onClick={() => handleUpgradePlan(p.code, p.name, p.quota, p.price)}
                      className={`mt-6 w-full rounded-lg py-2 text-xs font-semibold transition ${
                        isCurrent
                          ? "bg-slate-100 text-slate-500 cursor-default"
                          : "bg-[#FE6019] text-white hover:bg-orange-600"
                      }`}
                    >
                      {isCurrent ? "Mevcut Paket" : "Bu Pakete Geç"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </main>

      {/* Zhoes-style Soft-Lavender Floating Bottom Navigation Pill */}
      <nav className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
        <div className="flex items-center gap-1 rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-2xl shadow-slate-900/12 backdrop-blur-xl">
          {[
            { id: "overview" as TabId, label: "Ana Sayfa", icon: LayoutDashboard, badge: 0 },
            { id: "drafts" as TabId, label: "Depo", icon: FileCheck2, badge: 0 },
            { id: "store" as TabId, label: "Mağazam", icon: Store, badge: 0 },
            { id: "orders" as TabId, label: "Siparişler", icon: Package, badge: orders.filter((o) => o.status !== "delivered").length },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => selectTab(item.id)}
              className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === item.id
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span className="relative">
                <item.icon className="h-4 w-4 shrink-0" />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <Menu className="h-4 w-4 shrink-0" />
            <span>Diğer</span>
          </button>
        </div>
      </nav>

      {/* Pixel-Faithful Zhoes Left-Aligned Deep Navy "Diğer" Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-start bg-slate-950/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-[300px] flex-col bg-[#0B1838] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#FE6019] to-amber-400 text-xs font-black text-white">
                  V
                </span>
                <span className="text-base font-extrabold tracking-tight">VitrinFlow</span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={drawerSearch}
                onChange={(e) => setDrawerSearch(e.target.value)}
                placeholder="Sekme ara..."
                className="w-full rounded-xl border border-white/10 bg-[#13234D] pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-[#B7F34D] focus:outline-none"
              />
            </div>

            {/* Zhoes Bright Lime Otomasyon Merkezi Highlight */}
            <button
              onClick={() => {
                selectTab("flow");
                setDrawerOpen(false);
              }}
              className="mt-4 flex w-full items-center justify-between rounded-xl bg-[#B7F34D] px-4 py-3 text-xs font-extrabold text-[#0B1838] hover:opacity-95 transition shadow-md"
            >
              <span className="flex items-center gap-2">
                <Sliders className="h-4 w-4" /> Otomasyon Merkezi
              </span>
              <span className="text-[11px] font-bold">2 açık</span>
            </button>

            {/* 2 Side-by-Side Navy Shortcut Pills (Teklifler | Yorumlar) */}
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  selectTab("offers");
                  setDrawerOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#182B5C] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#1E3570] transition"
              >
                <TrendingUp className="h-4 w-4 text-blue-300" /> Teklifler
              </button>
              <button
                onClick={() => {
                  selectTab("messages");
                  setDrawerOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#182B5C] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#1E3570] transition"
              >
                <MessageSquare className="h-4 w-4 text-blue-300" /> Yorumlar
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-4 overflow-y-auto pr-1">
              {[
                {
                  group: "TELEGRAM & AI",
                  items: [
                    { id: "telegram" as TabId, label: "Telegram Kanalları", icon: Send },
                    { id: "studio" as TabId, label: "Görsel Stüdyo", icon: Wand2 },
                    { id: "queue" as TabId, label: "Canlı Kuyruk", icon: ListChecks },
                  ],
                },
                {
                  group: "GELİR & PAZARLAMA",
                  items: [
                    { id: "analytics" as TabId, label: "Analiz", icon: BarChart3 },
                    { id: "messages" as TabId, label: "Mesaj Merkezi", icon: MessageSquare },
                  ],
                },
                {
                  group: "HESAP & SİSTEM",
                  items: [
                    { id: "accounts" as TabId, label: "Hesaplarım", icon: Store },
                    { id: "rules" as TabId, label: "Fiyat & Stok Koruması", icon: Sliders },
                    { id: "team" as TabId, label: "Ekip & İçe Aktar", icon: Users },
                    { id: "billing" as TabId, label: "Paketler", icon: CreditCard },
                  ],
                },
              ].map((sec) => {
                const visible = sec.items.filter((i) =>
                  i.label.toLowerCase().includes(drawerSearch.toLowerCase())
                );
                if (visible.length === 0) return null;
                return (
                  <div key={sec.group}>
                    <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      {sec.group}
                    </div>
                    <div className="space-y-1">
                      {visible.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            selectTab(item.id);
                            setDrawerOpen(false);
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                            activeTab === item.id
                              ? "bg-white/15 text-white"
                              : "text-slate-300 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <item.icon className="h-4 w-4 text-slate-400" />
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{summary.organization.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{currentUserEmail}</div>
              </div>
              <Link
                href="/login"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.localStorage.removeItem("vitrinflow_token");
                    window.localStorage.removeItem("vitrinflow_user_email");
                  }
                }}
                title="Çıkış Yap"
                className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/15 transition"
              >
                <LogOut className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Tiptap-inspired Light Slide-over Editor */}
      {editingDraft && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">AI İlan Editörü</h2>
                <p className="text-[11px] text-slate-500">Taslak #{editingDraft.id}</p>
              </div>
              <button
                onClick={() => setEditingDraft(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-4 overflow-y-auto">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 mb-1.5">
                  <span>İlan Başlığı</span>
                  <span className={editingDraft.title.length > 60 ? "text-rose-600" : "text-slate-400"}>
                    {editingDraft.title.length}/60
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={60}
                  value={editingDraft.title}
                  onChange={(e) => setEditingDraft({ ...editingDraft, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-slate-600">Açıklama (Tiptap Editör)</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDraft({
                        ...editingDraft,
                        description: `${editingDraft.description} Hızlı kargo ve özenli paketleme ile gönderilir.`,
                      });
                      toast.success("AI ile SEO metni güçlendirildi.");
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-orange-50 border border-orange-200 px-2 py-1 text-[11px] font-semibold text-[#FE6019] hover:bg-indigo-100"
                  >
                    <Wand2 className="h-3 w-3" /> AI SEO Güçlendir
                  </button>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-500">
                    <button type="button" className="rounded p-1 hover:bg-slate-200 hover:text-slate-900">
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" className="rounded p-1 hover:bg-slate-200 hover:text-slate-900">
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" className="rounded p-1 hover:bg-slate-200 hover:text-slate-900">
                      <ListOrdered className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    value={editingDraft.description}
                    onChange={(e) =>
                      setEditingDraft({ ...editingDraft, description: e.target.value })
                    }
                    className="w-full bg-transparent p-3 text-xs leading-relaxed text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Geliş Fiyatı (TL)</label>
                  <input
                    type="number"
                    disabled
                    value={editingDraft.source_cost_tl}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Satış Fiyatı (TL)</label>
                  <input
                    type="number"
                    value={editingDraft.final_price_tl}
                    onChange={(e) =>
                      setEditingDraft({ ...editingDraft, final_price_tl: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-xs font-bold text-emerald-700"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2.5 border-t border-slate-200 pt-4">
              <button
                onClick={handleSaveEditingDraft}
                className="flex-1 rounded-lg bg-[#FE6019] py-2.5 text-xs font-semibold text-white hover:bg-orange-600"
              >
                Değişiklikleri Kaydet
              </button>
              <button
                onClick={() => setEditingDraft(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                İptal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
