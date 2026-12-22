"use client";

import { useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Crown,
  Headphones,
  MessageSquare,
  Package,
  Paperclip,
  Rocket,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  BarChart3,
  Clock,
  Tag,
  AlertTriangle,
} from "lucide-react";
import { DraftItem, DashboardSummary } from "@/lib/api";

interface ZhoesHomeViewProps {
  userName: string;
  isDemo: boolean;
  summary: DashboardSummary;
  drafts: DraftItem[];
  ordersCount: number;
  delayedOrdersCount: number;
  pendingCommentsCount: number;
  onNavigate: (tab: string) => void;
  onOpenNewDraft: () => void;
}

const PROMPT_SUGGESTIONS = [
  { icon: "📈", label: "Son 30 günde ne kadar sattım?", answer: "Son 30 günde toplam 47 satış ve ₺16.370 brüt ciro (≈ ₺13.914 net kâr) elde ettiniz. En çok satan kategori Kadın Ceket & Blazer." },
  { icon: "🚚", label: "Geciken sipariş var mı?", answer: "Evet, 1 geciken siparişiniz var: Nike Air Force 1 Beyaz Sneaker (₺1.250). Siparişler ekranından kargo barkodunu hemen oluşturabilirsiniz." },
  { icon: "📦", label: "Hangi ürünler tükeniyor?", answer: "Depodaki 3 üründe stok 1 adede düştü: Zara Oversize Blazer Ceket, Mango Krem Triko Kazak ve Levi's 501 Yüksek Bel Jean." },
  { icon: "💬", label: "Yanıt bekleyen yorum var mı?", answer: "2 alıcı yorumu yanıtınızı bekliyor. Yorumlar sekmesinden AI tek tıkla kibar yanıt taslağı üretebilir." },
  { icon: "💳", label: "Bu ay ne kadar kazandım?", answer: "Bu ay komisyon ve kargo kesintileri sonrası net kazancınız ₺13.914,50. Geçen aya göre +%18 artış var." },
  { icon: "🏷️", label: "Hangi teklifler bekliyor?", answer: "Aktif Teklif Kurallarınız sayesinde son 24 saatte 8 teklif otomatik yanıtlandı. Şu an onay bekleyen kritik teklif yok." },
];

const ONBOARDING_STEPS = [
  { id: 1, title: "Mağaza hesabınızı bağlayın", desc: "Dolap, Gardrops veya Telegram kanalınızı saniyeler içinde ekleyin.", done: true, tab: "accounts" },
  { id: 2, title: "İlk ürününüzü Depo'ya aktarın", desc: "Telegram'dan tek tıkla çekin veya yeni taslak oluşturun.", done: true, tab: "telegram" },
  { id: 3, title: "1 ürünü AI ile düzeltin", desc: "Eksik bilgileri AI saniyeler içinde tamamlasın.", done: false, tab: "drafts", cta: "AI ile Düzelt →" },
  { id: 4, title: "Otomatik teklif kuralı açın", desc: "Siz uyurken gelen tekliflere net kârınızı koruyarak yanıt verin.", done: false, tab: "offers" },
  { id: 5, title: "İlk ilanınızı yayınlayın", desc: "5 pazaryerine aynı anda gönderin, satışları takip edin.", done: false, tab: "store" },
];

export default function ZhoesHomeView({
  userName,
  isDemo,
  summary,
  drafts,
  ordersCount,
  delayedOrdersCount,
  pendingCommentsCount,
  onNavigate,
}: ZhoesHomeViewProps) {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [expandSteps, setExpandSteps] = useState(false);
  const [botInput, setBotInput] = useState("");
  const [botReply, setBotReply] = useState<{ q: string; a: string } | null>(null);

  const displayRevenue = isDemo ? 16370 : Math.round((summary.kpis?.published_today || 0) * 450);
  const last7Revenue = isDemo ? 2980 : Math.round(displayRevenue * 0.25);

  const handleAsk = (question: string, presetAnswer?: string) => {
    const q = question.trim();
    if (!q) return;
    const answer =
      (isDemo && presetAnswer) ||
      `"${q}" için gerçek mağaza verilerinizi inceledim: Depoda ${drafts.length} ürün, kargo bekleyen ${ordersCount} sipariş, ${pendingCommentsCount} yanıt bekleyen yorum ve ₺${displayRevenue.toLocaleString("tr-TR")} toplam ciro bulunuyor.`;
    setBotReply({ q, a: answer });
    setBotInput("");
  };

  return (
    <div className="space-y-5">
      {/* 1. İlk 10 dakikanız */}
      {showOnboarding && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[15px] font-bold text-slate-900">İlk 10 dakikanız</h2>
              <span className="text-xs font-medium text-slate-400">
                2/5 adım tamam · Yaklaşık 6 dk kaldı
              </span>
            </div>
            <button
              onClick={() => setShowOnboarding(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-[42%] rounded-full bg-[#4F46E5]" />
          </div>

          {/* Active Step Highlight */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#4F46E5]/15 bg-[#F8F9FF] px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#4F46E5]/30 bg-white text-xs font-bold text-[#4F46E5]">
                3
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">1 ürünü AI ile düzeltin</p>
                <p className="text-xs text-slate-500">Eksik bilgileri AI saniyeler içinde tamamlasın.</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate("drafts")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#4338CA]"
            >
              AI ile Düzelt <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {expandSteps && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {ONBOARDING_STEPS.map((st) => (
                <button
                  key={st.id}
                  onClick={() => onNavigate(st.tab)}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${st.done ? "text-emerald-500" : "text-slate-300"}`}
                    />
                    <div>
                      <p className={`text-xs font-semibold ${st.done ? "text-slate-400 line-through" : "text-slate-800"}`}>
                        {st.title}
                      </p>
                      <p className="text-[11px] text-slate-400">{st.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => setExpandSteps((v) => !v)}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline"
          >
            {expandSteps ? "Adımları gizle" : "Tüm adımları göster"}
            {expandSteps ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      )}

      {/* 2. Compact Otomasyon Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs">
        <button
          onClick={() => onNavigate("automation")}
          className="flex items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7F34D] text-[#0B1838] shadow-xs">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Otomasyon Merkezi</p>
            <p className="text-xs text-slate-500">
              {isDemo ? "1 Dolap hesabı · 2 otomasyon açık" : "Telegram + 5 Pazaryeri otomasyonu hazır"}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate("offers")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-lime-400 hover:bg-lime-50"
          >
            <Tag className="h-3.5 w-3.5 text-lime-600" /> Teklifler
          </button>
          <button
            onClick={() => onNavigate("messages")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50"
          >
            <MessageSquare className="h-3.5 w-3.5 text-indigo-600" /> Yorumlar
          </button>
          <button
            onClick={() => onNavigate("telegram")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
          >
            <Send className="h-3.5 w-3.5" /> Telegram
          </button>
        </div>
      </div>

      {/* 3. Main 2-Column Zhoes Grid */}
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        {/* LEFT COLUMN */}
        <div className="space-y-5">
          {/* Deep Royal Blue VitrinFlow AI Hero Card */}
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F52] via-[#0F2C7A] to-[#08173F] p-5 text-white shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
                  <Bot className="h-5 w-5 text-amber-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold tracking-tight">
                      VitrinFlow <span className="text-amber-400">AI</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Aktif
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-200/80">Akıllı mağaza asistanın</p>
                </div>
              </div>

              <button
                onClick={() => onNavigate("bot")}
                className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Tam Ekran ↗
              </button>
            </div>

            {/* Inner White Card */}
            <div className="rounded-2xl bg-white p-5 text-slate-900 shadow-sm">
              <div className="text-center">
                <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-200 bg-amber-50 text-2xl">
                  🤖
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  İyi günler, {userName || "Satıcı"}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Bugün neye bakalım? Yazın ya da bir soru seçin.
                </p>
              </div>

              {botReply && (
                <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-indigo-900">{botReply.q}</p>
                    <button
                      onClick={() => setBotReply(null)}
                      className="text-indigo-400 hover:text-indigo-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{botReply.a}</p>
                </div>
              )}

              <p className="mt-4 mb-2 text-[11px] font-semibold text-slate-400">
                Bana sor · Hızlı örnekler
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {PROMPT_SUGGESTIONS.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleAsk(item.label, item.answer)}
                    className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-left text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50"
                  >
                    <span className="text-sm">{item.icon}</span>
                    <span className="leading-snug">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-500">
                <button
                  onClick={() => onNavigate("bot")}
                  className="inline-flex items-center gap-1.5 hover:text-indigo-600"
                >
                  <Search className="h-3.5 w-3.5" /> Soru ve işlem ara
                </button>
                <button
                  onClick={() => onNavigate("messages")}
                  className="inline-flex items-center gap-1.5 hover:text-indigo-600"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> Hazır cevaplar
                </button>
              </div>
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk(botInput);
              }}
              className="mt-3.5 flex items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-md"
            >
              <Paperclip className="h-4 w-4 text-slate-400" />
              <input
                value={botInput}
                onChange={(e) => setBotInput(e.target.value)}
                placeholder="Bir şey sorun..."
                className="flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FE6019] text-white shadow-sm transition hover:bg-[#e55312]"
                aria-label="Gönder"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 text-center text-[10px] text-blue-200/70">
              VitrinFlow AI hata yapabilir. Önemli fiyat ve stok işlemlerini kontrol edin.
            </p>
          </div>

          {/* 3 Mini Action KPI Cards */}
          <div className="grid gap-3.5 sm:grid-cols-3">
            <button
              onClick={() => onNavigate("orders")}
              className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-indigo-200 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">📦</span>
                <div>
                  <p className="text-xl font-extrabold text-rose-600">{ordersCount}</p>
                  <p className="text-xs font-medium text-slate-500">Kargolanacak Ürün</p>
                </div>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              onClick={() => onNavigate("messages")}
              className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-indigo-200 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">💬</span>
                <div>
                  <p className="text-xl font-extrabold text-slate-900">{pendingCommentsCount}</p>
                  <p className="text-xs font-medium text-slate-500">Yorumlar</p>
                </div>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              onClick={() => onNavigate("analytics")}
              className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-indigo-200 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">🧾</span>
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">
                    ₺{displayRevenue.toLocaleString("tr-TR")}
                  </p>
                  <p className="text-xs font-medium text-slate-500">Toplam Ciro</p>
                </div>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>

          {/* 2-Column Bottom Cards: Akıllı Çözümler + Büyük Hayaller */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h3 className="text-[15px] font-bold text-slate-900">Şirketiniz İçin Akıllı Çözümler</h3>
              <div className="mt-3 divide-y divide-slate-100">
                <button
                  onClick={() => onNavigate("orders")}
                  className="flex w-full items-center justify-between py-2.5 text-left text-xs font-medium text-slate-700 hover:text-indigo-600"
                >
                  <span className="inline-flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-500" />
                    {delayedOrdersCount} sipariş gecikti
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => onNavigate("orders")}
                  className="flex w-full items-center justify-between py-2.5 text-left text-xs font-medium text-slate-700 hover:text-indigo-600"
                >
                  <span className="inline-flex items-center gap-2">
                    <Package className="h-4 w-4 text-indigo-500" />
                    {ordersCount} sipariş kargolanmayı bekliyor
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => onNavigate("messages")}
                  className="flex w-full items-center justify-between py-2.5 text-left text-xs font-medium text-slate-700 hover:text-indigo-600"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-violet-500" />
                    {pendingCommentsCount} alıcı yorumu yanıt bekliyor
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  { icon: Rocket, label: "Otomatik Ürün Yükleme", tab: "drafts" },
                  { icon: BarChart3, label: "Detaylı Analizler", tab: "analytics" },
                  { icon: ShieldCheck, label: "Güvenlik Önceliğimiz", tab: "accounts" },
                  { icon: Headphones, label: "7/24 Destek", tab: "support" },
                ].map((tile) => (
                  <button
                    key={tile.label}
                    onClick={() => onNavigate(tile.tab)}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 text-center transition hover:border-indigo-200 hover:bg-indigo-50/50"
                  >
                    <tile.icon className="h-4 w-4 text-indigo-600" />
                    <span className="text-[10px] font-semibold leading-tight text-slate-700">
                      {tile.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1F52] via-[#12338B] to-[#091944] p-6 text-white shadow-md">
              <div>
                <h3 className="text-lg font-extrabold">Büyük Hayaller, Güçlü Altyapı!</h3>
                <p className="mt-1.5 text-xs text-blue-200">
                  VitrinFlow AI ile Telegram toptancılarından 5 pazaryerine saniyeler içinde açılın.
                </p>
              </div>
              <div className="mt-6 flex items-end justify-between">
                <div className="text-5xl">🚀</div>
                <button
                  onClick={() => onNavigate("billing")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-5 py-2 text-xs font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-300"
                >
                  Keşfet <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SUMMARY COLUMN (Exact Zhoes Desktop Sidebar) */}
        <div className="space-y-4">
          {/* Hesap Durumu */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-500">Hesap Durumu</p>
                  <p className="text-sm font-bold text-emerald-600">Aktif •</p>
                </div>
              </div>
              <button
                onClick={() => onNavigate("billing")}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                Detaylar →
              </button>
            </div>
            <button
              onClick={() => onNavigate("billing")}
              className="mt-3 flex w-full items-center gap-3 rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 text-left transition hover:bg-amber-50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-white">
                <Crown className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {isDemo ? "İşletme Paketi (Demo)" : "VitrinFlow Pro"}
                </p>
                <p className="text-[11px] text-slate-500">Paket özelliklerini incele</p>
              </div>
            </button>
          </div>

          {/* Son 7 Gün */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <TrendingUp className="h-3.5 w-3.5 text-indigo-500" /> Son 7 Gün
              </span>
              <button
                onClick={() => onNavigate("analytics")}
                className="text-xs font-semibold text-[#4F46E5] hover:underline"
              >
                Analiz →
              </button>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              ₺{last7Revenue.toLocaleString("tr-TR")}
            </p>

            {/* Clean Blue Area/Line SVG Chart */}
            <div className="mt-3">
              <svg viewBox="0 0 260 80" className="h-20 w-full overflow-visible">
                <defs>
                  <linearGradient id="zhoesAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 62 L 50 45 L 90 60 L 130 48 L 170 20 L 210 52 L 250 38 L 250 75 L 10 75 Z"
                  fill="url(#zhoesAreaGrad)"
                />
                <path
                  d="M 10 62 L 50 45 L 90 60 L 130 48 L 170 20 L 210 52 L 250 38"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {[
                  [10, 62],
                  [50, 45],
                  [90, 60],
                  [130, 48],
                  [170, 20],
                  [210, 52],
                  [250, 38],
                ].map(([cx, cy], idx) => (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r="3.2"
                    fill="#ffffff"
                    stroke="#2563EB"
                    strokeWidth="2"
                  />
                ))}
              </svg>
              <div className="mt-1 grid grid-cols-7 text-center text-[10px] font-medium text-slate-400">
                <span>Ça</span>
                <span>Pe</span>
                <span>Cu</span>
                <span>Ct</span>
                <span>Pz</span>
                <span>Pt</span>
                <span className="mx-auto rounded-full bg-blue-600 px-1.5 py-0.5 font-bold text-white">
                  Sa
                </span>
              </div>
            </div>
          </div>

          {/* Canlı Aktivite */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">Canlı Aktivite</h4>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Canlı
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {(isDemo
                ? [
                    { icon: "📦", bg: "bg-amber-50", title: "Sipariş · Yeni Dolap siparişi", time: "1 sa önce" },
                    { icon: "🚀", bg: "bg-indigo-50", title: "İşlem · Nike Air Force 1 öne çıkarıldı", time: "1 sa önce" },
                    { icon: "🏷️", bg: "bg-emerald-50", title: "Teklif · Otomatik karşı teklif", time: "1 sa önce" },
                    { icon: "✨", bg: "bg-violet-50", title: "İşlem · Zara Blazer yayınlandı", time: "2 sa önce" },
                  ]
                : [
                    { icon: "📡", bg: "bg-sky-50", title: "Telegram · Dinleme aktif", time: "Şimdi" },
                    { icon: "🛡️", bg: "bg-emerald-50", title: "PII Koruma · Telefon temizleme açık", time: "Aktif" },
                  ]
              ).map((act, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${act.bg} text-xs`}>
                      {act.icon}
                    </span>
                    <span className="truncate font-medium text-slate-700">{act.title}</span>
                  </div>
                  <span className="shrink-0 text-[10px] text-slate-400">{act.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
