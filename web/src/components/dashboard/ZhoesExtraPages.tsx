"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Compass,
  CreditCard,
  ExternalLink,
  Headphones,
  Heart,
  Image as ImageIcon,
  Layers,
  Mail,
  MessageSquare,
  Paperclip,
  Play,
  Plus,
  Printer,
  Search,
  Send,
  Sparkles,
  Sun,
  Trophy,
  Wand2,
  X,
} from "lucide-react";
import { DraftItem } from "@/lib/api";

/* ============================================================================
   1. VITRINFLOW BOT (Full-Page AI Assistant)
   ============================================================================ */
export function ZhoesBotView({ userName, draftsCount }: { userName: string; draftsCount: number }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "ai"; text: string }>>([
    {
      role: "ai",
      text: `Merhaba ${userName || "Satıcı"}! Ben VitrinFlow AI mağaza asistanın. Satış raporları, komisyon hesaplama, Telegram ürün analizi veya teklif stratejisi hakkında ne sorarsan anında yanıtlarım.`,
    },
  ]);

  const sendMsg = (text: string) => {
    const q = text.trim();
    if (!q) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", text: q },
      {
        role: "ai",
        text: `"${q}" için mağaza verilerini taradım: Şu an depoda ${draftsCount} ürün bulunuyor. Dolap %15 ve Gardrops %10 komisyon oranları dikkate alındığında ortalama %34 net kâr marjıyla ilerliyorsun. İstersen Depo sekmesinden eksik bilgileri tek tıkla AI ile tamamlayabilirsin.`,
      },
    ]);
    setInput("");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F52] via-[#0F2C7A] to-[#08173F] p-5 text-white shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Bot className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-extrabold">
                VitrinFlow <span className="text-amber-400">Bot</span>
              </h2>
              <p className="text-xs text-blue-200">7/24 Akıllı E-Ticaret & Pazaryeri Asistanı</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
            ● Çevrimiçi
          </span>
        </div>

        <div className="h-[380px] space-y-3 overflow-y-auto rounded-2xl bg-white p-5 text-slate-900">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "bg-[#4F46E5] text-white"
                    : "border border-slate-100 bg-slate-50 text-slate-800"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {[
            "Bu ay net kârım ne kadar?",
            "Hangi ürünlere öne çıkarma yapayım?",
            "Dolap komisyon sonrası fiyat hesapla",
          ].map((chip) => (
            <button
              key={chip}
              onClick={() => sendMsg(chip)}
              className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100 transition hover:bg-white/20"
            >
              ✨ {chip}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMsg(input);
          }}
          className="mt-3 flex items-center gap-2 rounded-full bg-white p-1.5 pl-4"
        >
          <Paperclip className="h-4 w-4 text-slate-400" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="VitrinFlow Bot'a bir şey sorun..."
            className="flex-1 bg-transparent text-sm text-slate-800 outline-none"
          />
          <button
            type="submit"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FE6019] text-white hover:bg-[#e55312]"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
   2. ANALİZ (Analytics + En Çok Favorilenenler Hot-Pink Bars)
   ============================================================================ */
export function ZhoesAnalyticsView({
  userName,
  isDemo,
  drafts,
  onNavigate,
}: {
  userName: string;
  isDemo: boolean;
  drafts: DraftItem[];
  onNavigate: (tab: string) => void;
}) {
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");

  const favItems = isDemo
    ? [
        { name: "Nike Air Force 1 Beyaz Sneaker", tag: "Sneaker", color: "bg-slate-100 text-slate-700", likes: 88, price: 1250 },
        { name: "Levi's 501 Yüksek Bel Jean", tag: "Jean", color: "bg-blue-50 text-blue-700", likes: 51, price: 380 },
        { name: "Zara Oversize Blazer Ceket", tag: "Blazer", color: "bg-rose-50 text-rose-700", likes: 34, price: 450 },
        { name: "Mango Krem Triko Kazak", tag: "Triko", color: "bg-amber-50 text-amber-700", likes: 12, price: 220 },
      ]
    : drafts.slice(0, 4).map((d, i) => ({
        name: d.title,
        tag: d.brand || "Ürün",
        color: "bg-indigo-50 text-indigo-700",
        likes: Math.max(4, 24 - i * 5),
        price: d.final_price_tl,
      }));

  const maxLikes = Math.max(...favItems.map((f) => f.likes), 1);

  return (
    <div className="space-y-5">
      {/* Greeting Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4F46E5] text-white shadow-sm">
            <Sun className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              İyi günler, {userName || "Kullanıcı"}!
            </h2>
            <p className="text-xs text-slate-500">
              Stabil bir dönemdesiniz. Yeni fırsatları keşfetmeye ne dersiniz?
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2">
            <span className="text-xs text-slate-400">Satış</span>
            <span className="text-sm font-extrabold text-slate-900">{isDemo ? "47" : "0"}</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2">
            <span className="text-xs text-emerald-700">Gelir</span>
            <span className="text-sm font-extrabold text-emerald-700">
              {isDemo ? "₺16.370" : "₺0"}
            </span>
          </div>
        </div>
      </div>

      {/* Karşılaştırmalı Analiz */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Karşılaştırmalı Analiz</h3>
            <p className="text-xs text-slate-400">
              {period === "weekly" ? "Bu hafta vs geçen hafta" : "Bu ay vs geçen ay"}
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            <button
              onClick={() => setPeriod("weekly")}
              className={`rounded-lg px-3 py-1 ${period === "weekly" ? "bg-sky-100 text-sky-900" : "text-slate-500"}`}
            >
              Haftalık
            </button>
            <button
              onClick={() => setPeriod("monthly")}
              className={`rounded-lg px-3 py-1 ${period === "monthly" ? "bg-sky-100 text-sky-900" : "text-slate-500"}`}
            >
              Aylık
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Satış Adedi", val: isDemo ? (period === "weekly" ? "11" : "47") : "0", trend: isDemo ? "+%14" : "%0" },
            { label: "Gelir", val: isDemo ? (period === "weekly" ? "₺2.980" : "₺16.370") : "₺0", trend: isDemo ? "+%18" : "%0" },
            { label: "Siparişler", val: isDemo ? (period === "weekly" ? "12" : "51") : "0", trend: isDemo ? "+%9" : "%0" },
          ].map((c) => (
            <div key={c.label} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900">{c.val}</p>
              <p className="mt-1 text-[11px] font-semibold text-emerald-600">↗ {c.trend}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3 Secondary Stats */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Toplam Satış</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{isDemo ? "47" : "0"}</p>
          <p className="text-[11px] text-slate-400">Tüm zamanlar</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Ortalama Sepet</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{isDemo ? "₺348" : "—"}</p>
          <p className="text-[11px] text-slate-400">Sipariş başına</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">İptal & İade</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-600">0</p>
          <p className="text-[11px] text-slate-400">0 iptal · 0 iade</p>
        </div>
      </div>

      {/* Trend ve Stok Radarı */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
        <Compass className="mx-auto h-7 w-7 text-slate-400" />
        <h3 className="mt-3 text-sm font-extrabold text-slate-900">Trend ve stok radarı hazırlanıyor</h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
          Yeterli toplu ve anonim ilan verisi oluştuğunda hareketli kategoriler, öne çıkarma ve fiyat önerileri burada görünecek.
        </p>
        <button
          onClick={() => onNavigate("drafts")}
          className="mt-4 rounded-xl bg-[#4F46E5] px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#4338CA]"
        >
          Depoya git
        </button>
      </div>

      {/* En Çok Favorilenenler (Hot-Pink Progress Bars) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
            <Heart className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">En Çok Favorilenenler</h3>
            <p className="text-xs text-slate-400">En çok favori alan ilanların</p>
          </div>
        </div>

        {favItems.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">Henüz favorilenmiş ilan yok.</p>
        ) : (
          <div className="space-y-4">
            {favItems.map((item) => (
              <div key={item.name} className="flex items-center gap-3.5">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold ${item.color}`}>
                  {item.tag.slice(0, 6)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-slate-800">{item.name}</p>
                    <div className="flex items-center gap-3 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-pink-600">
                        ♥ {item.likes}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-400"
                        style={{ width: `${Math.round((item.likes / maxLikes) * 100)}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-[11px] font-medium text-slate-400">
                      {item.price} TL
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   3. GÖRSEL STÜDYO (3-Step Wizard)
   ============================================================================ */
export function ZhoesStudioView({ drafts, isDemo }: { drafts: DraftItem[]; isDemo: boolean }) {
  const [mode, setMode] = useState<"bulk" | "single">("bulk");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bgStyle, setBgStyle] = useState("Temiz beyaz");
  const [customPrompt, setCustomPrompt] = useState("");
  const [query, setQuery] = useState("");

  const items = isDemo
    ? [
        { id: "s1", label: "Blazer", title: "Zara Oversize Blazer Ceket", bg: "bg-rose-100/70 text-rose-900" },
        { id: "s2", label: "Triko", title: "Mango Krem Triko Kazak", bg: "bg-amber-100/70 text-amber-900" },
        { id: "s3", label: "Jean", title: "Levi's 501 Yüksek Bel Jean", bg: "bg-blue-100/70 text-blue-900" },
        { id: "s4", label: "Sneaker", title: "Nike Air Force 1 Beyaz", bg: "bg-slate-200/70 text-slate-900" },
        { id: "s5", label: "Elbise", title: "H&M Çiçekli Yazlık Elbise", bg: "bg-pink-100/70 text-pink-900" },
      ]
    : drafts.map((d) => ({
        id: String(d.id),
        label: (d.brand || "Ürün").slice(0, 7),
        title: d.title,
        bg: "bg-indigo-100/70 text-indigo-900",
      }));

  const filtered = items.filter((i) => i.title.toLowerCase().includes(query.toLowerCase()));

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      mode === "single"
        ? prev.includes(id) ? [] : [id]
        : prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const backgrounds = [
    { name: "Temiz beyaz", swatch: "bg-white border border-slate-200" },
    { name: "Stüdyo gri", swatch: "bg-slate-200" },
    { name: "Ahşap", swatch: "bg-amber-300" },
    { name: "Mermer", swatch: "bg-slate-100" },
    { name: "Doğal", swatch: "bg-emerald-100" },
    { name: "Gölgeli", swatch: "bg-zinc-200" },
  ];

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Wand2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Görsel Stüdyo</h2>
            <p className="text-xs text-slate-500">
              İlanından ürün seç, arka planı temizle, beğendiğini tek dokunuşla kapak yap.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs">
            <Coins className="h-4 w-4 text-amber-500" />
            <div>
              <p className="text-[9px] font-bold text-amber-700">BAKİYE</p>
              <p className="font-extrabold text-slate-900">{isDemo ? "120 kredi" : "0 kredi"}</p>
            </div>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            <button
              onClick={() => setMode("bulk")}
              className={`rounded-lg px-3 py-1.5 ${mode === "bulk" ? "bg-white text-violet-700 shadow-xs" : "text-slate-500"}`}
            >
              Toplu
            </button>
            <button
              onClick={() => setMode("single")}
              className={`rounded-lg px-3 py-1.5 ${mode === "single" ? "bg-white text-violet-700 shadow-xs" : "text-slate-500"}`}
            >
              Tek Görsel
            </button>
          </div>
        </div>
      </div>

      {/* 3-Step Purple Stepper */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xs">
        {[
          { n: 1 as const, label: "Ürün seç" },
          { n: 2 as const, label: "Arka plan" },
          { n: 3 as const, label: "Onayla" },
        ].map((st) => (
          <button
            key={st.n}
            onClick={() => setStep(st.n)}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
              step === st.n
                ? "bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                step === st.n ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              {st.n}
            </span>
            {st.label}
          </button>
        ))}
      </div>

      {/* 2-Column Workspace */}
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">1. Ürün Seç</h3>
              <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">
                {selectedIds.length} / 20
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="İlan ara..."
                  className="w-28 bg-transparent outline-none"
                />
              </div>
              <button
                onClick={() =>
                  setSelectedIds(selectedIds.length === filtered.length ? [] : filtered.map((f) => f.id))
                }
                className="text-xs font-semibold text-violet-700 hover:underline"
              >
                Tümü
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {filtered.map((item) => {
              const active = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`rounded-2xl border p-2 text-left transition ${
                    active ? "border-violet-600 ring-2 ring-violet-500/20" : "border-slate-100 hover:border-slate-300"
                  }`}
                >
                  <div className={`flex h-28 items-center justify-center rounded-xl text-xl font-extrabold ${item.bg}`}>
                    {item.label}
                  </div>
                  <p className="mt-2 truncate text-[11px] font-semibold text-slate-700">{item.title}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Background Selector */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">2. Arka Plan Seç</h3>
            <span className="text-[11px] font-medium text-slate-400">3 kredi / görsel</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {backgrounds.map((bg) => (
              <button
                key={bg.name}
                onClick={() => setBgStyle(bg.name)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-xs font-semibold transition ${
                  bgStyle === bg.name
                    ? "border-violet-600 bg-violet-50/40 text-violet-900"
                    : "border-slate-200 text-slate-700 hover:border-slate-300"
                }`}
              >
                <span className={`h-6 w-6 rounded-lg ${bg.swatch}`} />
                {bg.name}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <label className="text-[11px] font-semibold text-slate-500">
              Serbest arka plan tarifi (isteğe bağlı)
            </label>
            <input
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="ör. sıcak keten masa örtüsü, yumuşak gün ışığı"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-violet-500"
            />
          </div>

          <button
            disabled={selectedIds.length === 0}
            onClick={() => {
              setStep(3);
              toast.success(`${selectedIds.length} ürün için "${bgStyle}" arka plan oluşturuldu!`);
            }}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6366F1] py-3 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-45"
          >
            ✨ {selectedIds.length === 0 ? "Önce ürün seç" : `${selectedIds.length} Görseli Stüdyoda İşle`}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. PAKETLER + KREDİ MAĞAZASI + PAKET REHBERİ (Interactive ROI Calculator)
   ============================================================================ */
export function ZhoesBillingView() {
  const [subTab, setSubTab] = useState<"plans" | "credits" | "guide">("plans");
  const [yearly, setYearly] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // ROI Calculator sliders
  const [monthlyUploads, setMonthlyUploads] = useState(400);
  const [manualMins, setManualMins] = useState(4);
  const [monthlySales, setMonthlySales] = useState(25);
  const [avgPrice, setAvgPrice] = useState(350);

  const savedHours = Math.round((monthlyUploads * manualMins) / 60);
  const netPerSale = Math.round(avgPrice * 0.85);
  const monthlyNet = monthlySales * netPerSale;

  // Credits store
  const [selectedCredits, setSelectedCredits] = useState(1500);
  const [selectedSlots, setSelectedSlots] = useState(1);

  const plans = [
    {
      name: "Başlangıç",
      price: 0,
      desc: "Sistemi risksiz test etmek isteyen yeni satıcılar için",
      features: ["Aylık 50 AI ürün yükleme", "1 Telegram grubu + 2 pazaryeri", "PII telefon/link temizleyici", "Temel kâr hesaplayıcı"],
      highlight: false,
    },
    {
      name: "Pro",
      price: yearly ? 239 : 299,
      desc: "Düzenli satış yapan butik ve toptancı satıcılar için",
      features: ["Aylık 1.000 AI ürün yükleme", "Sınırsız Telegram grubu", "5 Pazaryeri (Dolap, Gardrops, Zebramo, Modacruz, BebeCruz)", "Otomatik Teklif & Yorum AI", "Görsel Stüdyo 100 Kredi/ay"],
      highlight: true,
    },
    {
      name: "Scale / İşletme",
      price: yearly ? 639 : 799,
      desc: "Çoklu mağaza ve ekip yöneten yüksek hacimli satıcılar için",
      features: ["Sınırsız AI ürün yükleme", "5 Mağaza hesabı + Ekip & RBAC", "Otomasyon Takvimi & Çapraz Stok", "Öncelikli WhatsApp desteği", "API & Webhook erişimi"],
      highlight: false,
    },
  ];

  const faqs = [
    { q: "Dolap/Gardrops paketi ile platform bağlantısı arasındaki fark nedir?", a: "VitrinFlow AI'da tüm paketler çoklu platform odaklıdır; Pro pakette 5 pazaryerini tek depodan ek ücret ödemeden yönetebilirsiniz." },
    { q: "Paketim ne zaman açılır?", a: "Ödeme onaylandığı anda paketiniz ve kredi haklarınız saniyeler içinde hesabınıza tanımlanır." },
    { q: "Paketimi daha sonra değiştirebilir miyim?", a: "Evet, dilediğiniz zaman bir üst pakete geçebilir veya aboneliğinizi tek tıkla iptal edebilirsiniz. Taahhüt yoktur." },
    { q: "Aylık yükleme kotam dolarsa ne olur?", a: "Paket yükseltmeden Kredi Mağazası'ndan ek kredi alarak yüklemeye kesintisiz devam edebilirsiniz." },
  ];

  return (
    <div className="space-y-5">
      {/* Sub-navigation pills */}
      <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-slate-200/80 bg-white p-1.5 text-xs font-semibold shadow-xs">
        {[
          { id: "plans", label: "📦 Paketler" },
          { id: "credits", label: "🪙 Kredi Mağazası" },
          { id: "guide", label: "❓ Paket Rehberi" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as "plans" | "credits" | "guide")}
            className={`rounded-xl px-4 py-2 transition ${
              subTab === t.id ? "bg-slate-100 text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "plans" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-emerald-700">● 01 · MAĞAZAN İÇİN DOĞRU PAKET</p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                İhtiyacın kadarını seç; istediğin zaman değiştir.
              </h2>
            </div>
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold">
              <button
                onClick={() => setYearly(false)}
                className={`rounded-lg px-4 py-1.5 ${!yearly ? "bg-slate-900 text-white" : "text-slate-600"}`}
              >
                Aylık
              </button>
              <button
                onClick={() => setYearly(true)}
                className={`rounded-lg px-4 py-1.5 ${yearly ? "bg-slate-900 text-white" : "text-slate-600"}`}
              >
                Yıllık <span className="ml-1 text-emerald-500">-%20</span>
              </button>
            </div>
          </div>

          {/* Interactive ROI Calculator (Exact Zhoes Green Sliders + Forest Green Card) */}
          <div className="grid overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs lg:grid-cols-[1.3fr_1fr]">
            <div className="p-6">
              <p className="text-[10px] font-bold tracking-wider text-slate-400">KENDİ SAYINLA HESAPLA</p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                Ne kadar süre ve net gelir elde ederim?
              </h3>
              <p className="text-xs text-slate-500">
                Yalnız senin girdiğin değerler ve güncel pazaryeri hizmet bedeli kullanılır.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">Aylık ürün yükleme</span>
                    <span className="rounded-lg bg-white px-2 py-0.5 font-extrabold text-slate-900">{monthlyUploads} ilan</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={2000}
                    step={50}
                    value={monthlyUploads}
                    onChange={(e) => setMonthlyUploads(Number(e.target.value))}
                    className="mt-3 w-full accent-emerald-700"
                  />
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">Elle ilan açma süresi</span>
                    <span className="rounded-lg bg-white px-2 py-0.5 font-extrabold text-slate-900">{manualMins} dk</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={15}
                    step={1}
                    value={manualMins}
                    onChange={(e) => setManualMins(Number(e.target.value))}
                    className="mt-3 w-full accent-emerald-700"
                  />
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">Aylık satış adedi</span>
                    <span className="rounded-lg bg-white px-2 py-0.5 font-extrabold text-slate-900">{monthlySales} adet</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={250}
                    step={5}
                    value={monthlySales}
                    onChange={(e) => setMonthlySales(Number(e.target.value))}
                    className="mt-3 w-full accent-emerald-700"
                  />
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">Ortalama satış fiyatı</span>
                    <span className="rounded-lg bg-white px-2 py-0.5 font-extrabold text-slate-900">{avgPrice} ₺</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={2500}
                    step={50}
                    value={avgPrice}
                    onChange={(e) => setAvgPrice(Number(e.target.value))}
                    className="mt-3 w-full accent-emerald-700"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between bg-[#0A2E1F] p-6 text-white">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-[10px] font-bold text-emerald-300">⏱ KAZANILAN SÜRE</p>
                  <p className="mt-1.5 text-2xl font-extrabold">Ayda {savedHours} saat</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-[10px] font-bold text-emerald-300">NET SATIŞ GELİRİ</p>
                  <p className="mt-1.5 text-2xl font-extrabold">
                    {monthlyNet.toLocaleString("tr-TR")} ₺/ay
                  </p>
                  <p className="mt-0.5 text-[10px] text-emerald-200/80">
                    Satış başı net ≈ {netPerSale} ₺
                  </p>
                </div>
              </div>
              <p className="mt-6 text-xs text-emerald-200/80">
                VitrinFlow AI Pro paketi (₺299/ay), aylık net satış gelirinizin yalnızca{" "}
                <strong className="text-white">
                  %{Math.max(0.5, Number(((299 / Math.max(monthlyNet, 1)) * 100).toFixed(1)))}
                </strong>{" "}
                kadarına denk gelir.
              </p>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  p.highlight
                    ? "border-[#4F46E5] bg-indigo-50/20 shadow-md ring-2 ring-[#4F46E5]/15"
                    : "border-slate-200/80 bg-white shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-900">{p.name}</h3>
                    {p.highlight && (
                      <span className="rounded-full bg-[#4F46E5] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        En Popüler
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{p.desc}</p>
                  <p className="mt-4 text-3xl font-extrabold text-slate-900">
                    ₺{p.price}
                    <span className="text-xs font-medium text-slate-400"> / ay</span>
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-700">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => toast.success(`${p.name} paketi seçildi! Ödeme ekranı hazırlanıyor.`)}
                  className={`mt-6 w-full rounded-xl py-2.5 text-xs font-bold transition ${
                    p.highlight
                      ? "bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                      : "border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {p.price === 0 ? "Mevcut Paket" : "Paketi Seç"}
                </button>
              </div>
            ))}
          </div>

          {/* Expandable Feature Comparison */}
          <div className="text-center">
            <button
              onClick={() => setShowCompare((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:border-indigo-300"
            >
              Tüm özellikleri karşılaştır
              {showCompare ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>

          {showCompare && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400">
                    <th className="py-2.5">ÖZELLİK</th>
                    <th className="py-2.5 text-center">Başlangıç</th>
                    <th className="py-2.5 text-center text-[#4F46E5]">Pro</th>
                    <th className="py-2.5 text-center">Scale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {[
                    ["Yüzlerce ürünü tek seferde toplu yükle", "✓", "✓", "✓"],
                    ["AI ile satış getiren başlık & açıklama üret", "✓", "✓", "✓"],
                    ["Telegram özel grup MTProto bağlantısı", "1 Grup", "Sınırsız", "Sınırsız"],
                    ["Otomatik teklif yanıtlama", "—", "✓", "✓"],
                    ["Satılan ürün diğer kanallarda otomatik kapansın", "—", "✓", "✓"],
                    ["Barkod yazdırma (toplu kargo etiketi)", "—", "✓", "✓"],
                    ["Ekip yönetimi (rol ve yetki paylaşımı)", "—", "—", "✓"],
                    ["API & Webhook erişimi", "—", "—", "1.200 istek/saat"],
                  ].map(([feat, a, b, c]) => (
                    <tr key={feat}>
                      <td className="py-3">{feat}</td>
                      <td className="py-3 text-center">{a}</td>
                      <td className="py-3 text-center font-bold text-[#4F46E5]">{b}</td>
                      <td className="py-3 text-center">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Ödeme Geçmişim + FAQ */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Ödeme geçmişim</h3>
            <p className="text-xs text-slate-400">Satın alma taleplerin burada listelenir</p>
            <div className="mt-3 rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
              Henüz ödeme yok.
            </div>
          </div>

          <div className="grid gap-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:grid-cols-[280px_1fr]">
            <div>
              <p className="text-[10px] font-bold tracking-wider text-slate-400">AKLINDA SORU KALMASIN</p>
              <h3 className="mt-1 text-2xl font-extrabold leading-tight text-slate-900">
                Kısa sorular, net cevaplar.
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {faqs.map((f, idx) => (
                <div key={f.q} className="py-3">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="flex w-full items-center justify-between text-left text-xs font-bold text-slate-800"
                  >
                    <span>
                      <span className="mr-2 text-slate-400">0{idx + 1}</span>
                      {f.q}
                    </span>
                    <Plus className={`h-4 w-4 text-slate-400 transition ${openFaq === idx ? "rotate-45" : ""}`} />
                  </button>
                  {openFaq === idx && (
                    <p className="mt-2 pl-6 text-xs leading-relaxed text-slate-500">{f.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {subTab === "credits" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-base font-extrabold text-slate-900">Kredi Paketleri</h3>
            <p className="text-xs text-slate-500">1 Kredi = 0,25 TL · Satın aldığın krediler 12 ay geçerlidir.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { amt: 100, tl: 25 },
                { amt: 500, tl: 125 },
                { amt: 1500, tl: 375 },
                { amt: 5000, tl: 1250 },
              ].map((c) => (
                <button
                  key={c.amt}
                  onClick={() => setSelectedCredits(c.amt)}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    selectedCredits === c.amt
                      ? "border-[#4F46E5] bg-indigo-50/40 ring-2 ring-[#4F46E5]/15"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-sm font-extrabold text-slate-900">{c.amt.toLocaleString("tr-TR")} Kredi</p>
                  <p className="mt-1 text-xs font-bold text-[#4F46E5]">{c.tl} ₺</p>
                  <p className="text-[10px] text-slate-400">0,25 ₺/kredi</p>
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-3.5 text-xs">
              <span className="font-semibold text-slate-600">Toplam ({selectedCredits} Kredi)</span>
              <span className="text-base font-extrabold text-[#4F46E5]">
                {(selectedCredits * 0.25).toLocaleString("tr-TR")} ₺
              </span>
            </div>
            <button
              onClick={() => toast.success(`${selectedCredits} Kredi siparişi oluşturuldu.`)}
              className="mt-3 w-full rounded-xl bg-[#4F46E5] py-3 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              Ödemeye Geç
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-base font-extrabold text-slate-900">Ek Hesap Hakkı (Slot)</h3>
            <p className="text-xs text-slate-500">Birden fazla mağazayı tek panelden yönetin · 30 gün geçerli.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { s: 1, tl: 50 },
                { s: 3, tl: 150 },
                { s: 5, tl: 250 },
                { s: 10, tl: 500 },
              ].map((item) => (
                <button
                  key={item.s}
                  onClick={() => setSelectedSlots(item.s)}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    selectedSlots === item.s
                      ? "border-[#4F46E5] bg-indigo-50/40 ring-2 ring-[#4F46E5]/15"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-sm font-extrabold text-slate-900">{item.s} Hesap Hakkı</p>
                  <p className="mt-1 text-xs font-bold text-[#4F46E5]">{item.tl} ₺</p>
                  <p className="text-[10px] text-slate-400">30 gün · 50 ₺/hesap</p>
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-3.5 text-xs">
              <span className="font-semibold text-slate-600">Seçilen ({selectedSlots} Hesap Hakkı)</span>
              <span className="text-base font-extrabold text-[#4F46E5]">{selectedSlots * 50} ₺</span>
            </div>
            <button
              onClick={() => toast.success(`${selectedSlots} Ek Hesap Hakkı siparişi oluşturuldu.`)}
              className="mt-3 w-full rounded-xl bg-[#4F46E5] py-3 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              Ödemeye Geç
            </button>
          </div>
        </div>
      )}

      {subTab === "guide" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { title: "Paket", badge: "Aylık kota · Otomasyon", desc: "Aylık yükleme hakkın, bağlayabileceğin hesap sayısı ve otomasyonlar." },
              { title: "Kredi", badge: "12 ay geçerli", desc: "Kotan bitince paket yükseltmeden yüklemeye devam etmeni sağlayan ek bakiye." },
              { title: "Hesap hakkı (slot)", badge: "50 ₺ / hak", desc: "Paketindeki hesap sayısının üstüne ek mağaza bağlama hakkı." },
            ].map((g) => (
              <div key={g.title} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                  {g.badge}
                </span>
                <h4 className="mt-3 text-base font-extrabold text-slate-900">{g.title}</h4>
                <p className="mt-1 text-xs text-slate-500">{g.desc}</p>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h4 className="text-sm font-extrabold text-slate-900">Farklı platformlara bağlanmak</h4>
            <p className="text-xs text-slate-500">Ürünlerini Dolap dışında Gardrops, Zebramo, Modacruz ve BebeCruz'da da satabilirsin.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Tek depo", "Ürünü bir kez depoya eklersin, istediğin kanala oradan gönderirsin."],
                ["Stok uyumu", "Bir kanalda satılan ürün, satış görüldüğünde diğer bağlı kanallarda kapatılır."],
                ["Daha çok alıcı", "Aynı ürün 5 farklı kitleye ulaşır, satış şansın katlanır."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <p className="text-xs font-bold text-slate-900">{t}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. SEVİYE (Gamification + Son 7 Günde Sana Ne Kazandırdık)
   ============================================================================ */
export function ZhoesLevelView({ userName, isDemo }: { userName: string; isDemo: boolean }) {
  const [missionTab, setMissionTab] = useState<"daily" | "weekly" | "milestones">("daily");

  return (
    <div className="space-y-5">
      {/* Bronz Kademe Card */}
      <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-800 text-white shadow-md">
              <Trophy className="h-6 w-6" />
              <span className="text-[9px] font-bold">LV 1</span>
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">{userName || "Satıcı"}</h2>
              <p className="text-xs font-semibold text-amber-700">● Bronz kademe</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">🔥 Giriş serisi: {isDemo ? "4 gün" : "1 gün"}</span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">📦 Yükleme serisi: {isDemo ? "3 gün" : "0 gün"}</span>
          </div>
        </div>

        <div className="mt-4">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: isDemo ? "45%" : "0%" }} />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
            <span>{isDemo ? "450 / 1.000 XP" : "0 / 1.000 XP"}</span>
            <span>Sonraki seviyeye: Gümüş Kademe</span>
          </div>
        </div>
      </div>

      {/* SON 7 GÜNDE SANA NE KAZANDIRDIK */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">SON 7 GÜNDE SANA NE KAZANDIRDIK</h3>
            <p className="text-[11px] text-slate-400">SON 7 GÜN · GERÇEK KAYITLARDAN</p>
          </div>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" /> Karneyi Yazdır / PDF
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-sm font-extrabold text-slate-900">
            ⏱ Yaklaşık <span className="text-emerald-700">{isDemo ? "1 saat 45 dk" : "0 dk"}</span> kazandın
          </p>
          <p className="text-xs text-slate-600">
            {isDemo ? "41 işlem" : "0 işlem"} senin yerine otomatik yapıldı.
          </p>
        </div>

        <div className="mt-3 space-y-2 text-xs">
          {[
            { n: isDemo ? 12 : 0, text: "ürün senin yerine yayınlandı", mins: isDemo ? "≈36 dk" : "0 dk", color: "text-emerald-600" },
            { n: isDemo ? 8 : 0, text: "ilan öne çıkarıldı", mins: isDemo ? "≈8 dk" : "0 dk", color: "text-amber-600" },
            { n: isDemo ? 15 : 0, text: "teklif otomatik yanıtlandı", mins: isDemo ? "≈30 dk" : "0 dk", color: "text-indigo-600" },
            { n: isDemo ? 6 : 0, text: "fiyat önerisi uygulandı", mins: isDemo ? "≈6 dk" : "0 dk", color: "text-violet-600" },
            { n: isDemo ? 9 : 0, text: "üründe toplu işlem yapıldı", mins: isDemo ? "≈14 dk" : "0 dk", color: "text-slate-700" },
          ].map((row) => (
            <div key={row.text} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-2.5">
              <span>
                <strong className={`mr-1.5 text-sm ${row.color}`}>{row.n}</strong>
                <span className="text-slate-700">{row.text}</span>
              </span>
              <span className="font-semibold text-slate-400">{row.mins}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Görevler */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900">Görevler</h3>
          <div className="inline-flex gap-1 text-xs font-semibold">
            {[
              { id: "daily", label: "Günlük" },
              { id: "weekly", label: "Haftalık" },
              { id: "milestones", label: "Kilometre Taşları" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setMissionTab(t.id as "daily" | "weekly" | "milestones")}
                className={`rounded-lg px-3 py-1 ${
                  missionTab === t.id ? "bg-emerald-600 text-white" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {[
            { title: "Telegram'dan 3 ürün çek ve AI ile düzenle", xp: "+50 XP", done: isDemo },
            { title: "1 alıcı yorumunu AI taslağı ile yanıtla", xp: "+30 XP", done: false },
            { title: "Otomatik Teklif kuralını aktif et", xp: "+100 XP", done: isDemo },
          ].map((m) => (
            <div key={m.title} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className={`h-4 w-4 ${m.done ? "text-emerald-500" : "text-slate-300"}`} />
                <span className={m.done ? "text-slate-400 line-through" : "font-semibold text-slate-800"}>{m.title}</span>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">{m.xp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   6. EĞİTİM (Video Lessons + 12 Yazılı Satıcı Rehberleri)
   ============================================================================ */
const LESSONS = [
  { id: "l1", title: "VitrinFlow'a hoş geldin", meta: "3 dk · 3 adım rehber", steps: ["Mağaza hesaplarını Hesap Bağla ekranından ekle.", "Telegram kanalını telefon + kod ile bağla.", "İlk ürününü Depo'ya çekip AI ile yayınla."] },
  { id: "l2", title: "İlk Ürününüzü Ekleyin", meta: "5 dk · Videolu ders", steps: ["Fotoğrafları seçtikten sonra AI Doldur ile başlık, kategori, marka ve renk önerisi al.", "Üstteki eksik alan yongalarına dokunarak eksik kalan alanlara doğrudan atla.", "Tüm alanlar dolunca Kaydet ve Yükle düğmesiyle hemen yayınla."] },
  { id: "l3", title: "Telegram Toptancı Bağlantısı", meta: "4 dk · 3 adım rehber", steps: ["Telegram sekmesinden telefon numaranı gir ve 5 haneli kodu onayla.", "Özel/davetli toptancı grupların otomatik listelenir.", "İstediğin ürünün yanındaki ✨ AI Düzenle & Yayınla butonuna bas."] },
  { id: "l4", title: "Toplu Yükleme Nasıl Yapılır?", meta: "7 dk · Videolu ders", steps: ["Depo ekranında birden fazla ürünü kutucuklarla seç.", "Üstteki AI Toplu butonu ile başlık ve net kâr fiyatlarını hesaplat.", "Tek tıkla 5 pazaryeri kuyruğuna gönder."] },
  { id: "l5", title: "Öne Çıkarma Stratejisi", meta: "6 dk · 3 adım rehber", steps: ["Mağazam ekranında 'Satmıyor' etiketli ürünleri filtrele.", "Akşam 20:00–22:30 arası yoğun saatlerde Öne Çıkar uygula.", "Analiz ekranındaki En Çok Favorilenenler barlarını takip et."] },
  { id: "l6", title: "Otomasyon ile Zaman Kazanın", meta: "6 dk · 3 adım rehber", steps: ["Otomasyon Merkezi'nden yükleme takvimini aç.", "Teklif Kuralları'nda minimum kâr eşiğini belirle.", "İşlem Günlüğü'nden yapılan her adımı takip et veya geri al."] },
];

const GUIDES = [
  { title: "Telegram'daki tüm ürünlerimi Dolap'ta nasıl paylaşırım?", desc: "Özel toptancı gruplarından çekilen fotoğrafları PII temizliği ile Dolap ilanına dönüştürün.", mins: "2 dk okuma" },
  { title: "Dolap ve Gardrops'u Aynı Anda Yönetmek", desc: "Ürünleri iki kez hazırlamanıza gerek yok. Tek depodan 5 kanala yayınlayın.", mins: "5 dk okuma" },
  { title: "Dolap Komisyon Oranları ve Net Kâr Hesaplama", desc: "Komisyon kesintisi ve kargo maliyeti hesaba katılmadan girilen fiyatlar kârı eritir.", mins: "5 dk okuma" },
  { title: "Dolap Teklif Yönetimi ve Otomatik Pazarlık", desc: "Düşük teklifleri reddederken alıcıyı kaçırmayın: kârınızı koruyan karşı teklif kuralları.", mins: "4 dk okuma" },
  { title: "Dolap Kargo Kodu Alma ve Toplu Barkod Etiketi", desc: "Siparişler arttıkça kargo kodu kopyalamak zaman alır. Otomatik kargo kodu ve termal etiket.", mins: "5 dk okuma" },
  { title: "Çoklu Mağaza ve Ekip Yönetimi Rehberi", desc: "Birden fazla mağazayı tek ekrandan izlemek ve çalışanlara güvenli yetki vermek.", mins: "5 dk okuma" },
];

export function ZhoesEducationView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [activeLesson, setActiveLesson] = useState(LESSONS[1]);
  const [completedIds, setCompletedIds] = useState<string[]>(["l1"]);
  const [readingGuide, setReadingGuide] = useState<(typeof GUIDES)[number] | null>(null);

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* Left Player & Steps */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="relative flex h-64 flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#0F2C7A] to-slate-900 p-6 text-center text-white">
            <button
              onClick={() => toast.success(`"${activeLesson.title}" eğitim dersi oynatılıyor.`)}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs transition hover:scale-105 hover:bg-white/30"
            >
              <Play className="ml-0.5 h-6 w-6 fill-white text-white" />
            </button>
            <p className="mt-3 text-base font-extrabold">{activeLesson.title}</p>
            <p className="mt-1 text-xs text-blue-200">{activeLesson.meta}</p>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">Başlangıç</span>
              <span className="text-slate-400">{activeLesson.meta}</span>
            </div>
            <h3 className="mt-2 text-base font-extrabold text-slate-900">{activeLesson.title}</h3>
            <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
              {activeLesson.steps.map((s, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                    {idx + 1}
                  </span>
                  <span>{s}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => onNavigate("drafts")}
                className="rounded-xl bg-[#0B1838] px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Depoya Git →
              </button>
              <button
                onClick={() => {
                  if (!completedIds.includes(activeLesson.id)) {
                    setCompletedIds((prev) => [...prev, activeLesson.id]);
                  }
                  toast.success("Ders tamamlandı olarak işaretlendi (+25 XP)!");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {completedIds.includes(activeLesson.id) ? "Tamamlandı" : "Tamamladım"}
              </button>
            </div>
          </div>
        </div>

        {/* Right Playlist */}
        <div className="space-y-2.5">
          {LESSONS.map((lesson) => {
            const isSel = activeLesson.id === lesson.id;
            const isDone = completedIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                onClick={() => setActiveLesson(lesson)}
                className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                  isSel
                    ? "border-[#4F46E5] bg-indigo-50/40 shadow-xs"
                    : "border-slate-200/80 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg">
                    {isDone ? "✅" : "🎓"}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{lesson.title}</p>
                    <p className="text-[11px] text-slate-400">{lesson.meta}</p>
                  </div>
                </div>
                <Play className="h-4 w-4 text-slate-400" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Yazılı Satıcı Rehberleri */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <BookOpen className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Yazılı Satıcı Rehberleri</h3>
            <p className="text-xs text-slate-400">Dolap, Gardrops, Telegram, komisyon ve kargo stratejileri</p>
          </div>
        </div>

        <div className="grid gap-3.5 md:grid-cols-3">
          {GUIDES.map((g) => (
            <div key={g.title} className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition hover:border-indigo-200 hover:bg-white">
              <div>
                <h4 className="text-xs font-extrabold leading-snug text-slate-900">{g.title}</h4>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">{g.desc}</p>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">⏱ {g.mins}</span>
                <button
                  onClick={() => setReadingGuide(g)}
                  className="inline-flex items-center gap-1 font-bold text-[#4F46E5] hover:underline"
                >
                  Oku <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {readingGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-extrabold text-slate-900">{readingGuide.title}</h3>
              <button onClick={() => setReadingGuide(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">{readingGuide.desc}</p>
            <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-xs text-slate-700">
              <p><strong>1. Hazırlık:</strong> Ürünlerinizi Telegram kanalından veya Excel'den Depo'ya aktarın.</p>
              <p><strong>2. AI Optimizasyon:</strong> PII filtresi iletişim bilgilerini temizler, Gemini AI SEO başlığı ve net kâr fiyatını hesaplar.</p>
              <p><strong>3. Yayın & Senkron:</strong> 5 pazaryerine aynı anda gönderin; biri satıldığında diğerlerinde stok otomatik kapanır.</p>
            </div>
            <button
              onClick={() => setReadingGuide(null)}
              className="mt-5 w-full rounded-xl bg-[#4F46E5] py-2.5 text-xs font-bold text-white"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   7. DESTEK (Support Tickets)
   ============================================================================ */
export function ZhoesSupportView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [tickets, setTickets] = useState<Array<{ id: string; subject: string; status: string; date: string }>>([]);
  const [showModal, setShowModal] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const createTicket = () => {
    if (!subject.trim()) return;
    setTickets((prev) => [
      { id: `TKT-${100 + prev.length + 1}`, subject: subject.trim(), status: "İnceleniyor", date: "Az önce" },
      ...prev,
    ]);
    setSubject("");
    setBody("");
    setShowModal(false);
    toast.success("Destek talebiniz oluşturuldu. Ortalama 2 saat içinde dönüş yapılacaktır.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Headphones className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Destek</h2>
            <p className="text-xs text-slate-500">Takıldığın yerde hızlı çözüm ya da doğrudan destek ekibine yaz.</p>
            <p className="text-[11px] font-semibold text-emerald-600">● 09:00 - 21:00 arası ortalama 2 saat içinde yanıt</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4338CA]"
        >
          <Plus className="h-4 w-4" /> Yeni Talep Oluştur
        </button>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-3">
        <button
          onClick={() => onNavigate("billing")}
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs hover:border-indigo-200"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">Paket Rehberi</p>
              <p className="text-[11px] text-slate-400">Paket, kredi ve hesap hakkı</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>

        <button
          onClick={() => onNavigate("education")}
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs hover:border-indigo-200"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Play className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">Eğitim Videoları</p>
              <p className="text-[11px] text-slate-400">Adım adım kurulum ve kullanım</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>

        <a
          href="mailto:destek@vitrinflow.com"
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs hover:border-indigo-200"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">Doğrudan E-posta</p>
              <p className="text-[11px] text-slate-400">destek@vitrinflow.com</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </a>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xs">
        {tickets.length === 0 ? (
          <div className="py-8 text-center">
            <div className="mx-auto mb-3 text-4xl">🎧</div>
            <h3 className="text-sm font-extrabold text-slate-900">Henüz destek talebin yok</h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
              Bir sorunla karşılaştığında konu seçip ekran görüntüsüyle birlikte bize gönderebilirsin.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> İlk Talebi Oluştur
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tickets.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <span className="mr-2 font-mono font-bold text-slate-400">{t.id}</span>
                  <span className="font-bold text-slate-900">{t.subject}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-700">{t.status}</span>
                  <span className="text-slate-400">{t.date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Yeni Destek Talebi</h3>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Konu başlığı (ör. Gardrops bağlantısı)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#4F46E5]"
              />
              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Yaşadığınız durumu kısaca açıklayın..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#4F46E5]"
              />
            </div>
            <button
              onClick={createTicket}
              className="mt-4 w-full rounded-xl bg-[#4F46E5] py-2.5 text-xs font-bold text-white"
            >
              Talebi Gönder
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   8. MESAJ MERKEZİ (Müşteri Köşesi)
   ============================================================================ */
export function ZhoesMessageCenterView() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <span className="text-3xl">💬</span>
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">Müşteri Köşesi</h3>
          <p className="text-xs text-slate-500">
            Dolap, Gardrops, Zebramo, Modacruz ve BebeCruz alıcı mesajların tek ekranda. Yanıtlayabilir, AI ile taslak alabilirsin.
          </p>
        </div>
      </div>

      <div className="py-16 text-center text-slate-400">
        <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
        <p className="mt-2 text-xs font-medium">Henüz mesaj yok.</p>
      </div>
    </div>
  );
}
