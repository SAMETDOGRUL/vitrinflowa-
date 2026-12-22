"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageSquare,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Store,
  Tag,
  Truck,
  X,
} from "lucide-react";

interface ZhoesAutomationViewProps {
  isDemo: boolean;
  onNavigate: (tab: string) => void;
}

interface LogEntry {
  id: string;
  title: string;
  category: string;
  actor: "SEN" | "SİSTEM";
  time: string;
  undoable: boolean;
  undone?: boolean;
}

const INITIAL_LOGS: LogEntry[] = [
  { id: "l1", title: "Toplu fiyat değişikliği · 3 ürün", category: "Fiyat", actor: "SEN", time: "57 dk önce", undoable: true },
  { id: "l2", title: "Nike Air Force 1 öne çıkarıldı", category: "24 roket", actor: "SİSTEM", time: "1 sa önce", undoable: false },
  { id: "l3", title: "Zara Blazer yayınlandı", category: "Dolap", actor: "SİSTEM", time: "2 sa önce", undoable: false },
  { id: "l4", title: "Teklif yanıtlandı: 400₺", category: "Karşı teklif", actor: "SİSTEM", time: "1 gün önce", undoable: false },
  { id: "l5", title: "AI ile toplu düzeltme · 2 ürün", category: "Açıklama", actor: "SEN", time: "2 gün önce", undoable: true },
];

export default function ZhoesAutomationView({ isDemo, onNavigate }: ZhoesAutomationViewProps) {
  const [filter, setFilter] = useState<"all" | "on" | "off">("all");
  const [search, setSearch] = useState("");
  const [selectedAuto, setSelectedAuto] = useState<"calendar" | "offers" | "shipping">("calendar");
  const [showErrorBanner, setShowErrorBanner] = useState(true);
  const [logRange, setLogRange] = useState<"today" | "3d" | "7d">("3d");
  const [logs, setLogs] = useState<LogEntry[]>(isDemo ? INITIAL_LOGS : []);
  const [selectedDay, setSelectedDay] = useState<number>(22);
  const [scheduledDays, setScheduledDays] = useState<number[]>(isDemo ? [22, 24] : []);

  const [toggles, setToggles] = useState({
    calendar: true,
    offers: true,
    shipping: false,
  });

  const activeCount = Object.values(toggles).filter(Boolean).length;

  const automations = [
    {
      id: "calendar" as const,
      title: "Otomatik Ürün Yükleme Takvimi",
      sub: isDemo ? "24s: 6 işlem" : "24s: 0 işlem",
      tag: "ÜRÜN YÖNETİMİ",
      desc: "Belirlediğin tarih ve saatte hazırladığın ürünleri Dolap & Gardrops hesaplarına otomatik yükler.",
      icon: Calendar,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      id: "offers" as const,
      title: "Otomatik Teklif Cevaplama",
      sub: isDemo ? "24s: 8 işlem · 1 hata" : "24s: 0 işlem",
      tag: "TEKLİFLER",
      desc: "Alıcılardan gelen teklifleri net kâr eşiğine göre kabul eder, karşı teklif verir veya reddeder.",
      icon: Tag,
      color: "bg-sky-50 text-sky-600",
    },
    {
      id: "shipping" as const,
      title: "Otomatik Kargo Kodu",
      sub: "Lojistik",
      tag: "LOJİSTİK",
      desc: "Yeni sipariş geldiğinde kargo takip kodunu otomatik oluşturup barkod kuyruğuna ekler.",
      icon: Truck,
      color: "bg-slate-100 text-slate-600",
    },
  ].filter((a) => {
    const isOn = toggles[a.id];
    if (filter === "on" && !isOn) return false;
    if (filter === "off" && isOn) return false;
    if (search && !a.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleUndo = (id: string) => {
    setLogs((prev) => prev.map((l) => (l.id === id ? { ...l, undone: true } : l)));
    toast.success("İşlem başarıyla geri alındı.");
  };

  const handleAddPlan = () => {
    if (!scheduledDays.includes(selectedDay)) {
      setScheduledDays((prev) => [...prev, selectedDay]);
    }
    toast.success(`${selectedDay} Aralık 2026 için otomatik yükleme planı oluşturuldu.`);
  };

  return (
    <div className="space-y-5">
      {/* Top Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          {[
            { id: "all", label: `Tümü 3` },
            { id: "on", label: `Açık ${activeCount}` },
            { id: "off", label: `Kapalı ${3 - activeCount}` },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as "all" | "on" | "off")}
              className={`rounded-lg px-3 py-1.5 transition ${
                filter === f.id ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Otomasyon ara..."
            className="w-44 bg-transparent outline-none"
          />
        </div>
      </div>

      {/* Ring Summary Card */}
      <div className="flex items-center gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="26" fill="none" stroke="#E2E8F0" strokeWidth="6" />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="#7C3AED"
              strokeWidth="6"
              strokeDasharray={`${(activeCount / 3) * 163} 163`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute text-center">
            <p className="text-sm font-extrabold leading-none text-slate-900">{activeCount}/3</p>
            <p className="text-[9px] font-semibold text-slate-400">açık</p>
          </div>
        </div>
        <div>
          <p className="text-xl font-extrabold text-slate-900">
            {isDemo ? "14" : "0"} <span className="text-sm font-semibold text-slate-500">işlem</span>
          </p>
          <p className="text-xs text-slate-500">Son 24 saatte senin yerine tamamlandı</p>
        </div>
      </div>

      {/* 2 Quick Jump Row */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          onClick={() => onNavigate("offers")}
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-indigo-200"
        >
          <span className="inline-flex items-center gap-2">
            <Tag className="h-4 w-4 text-blue-600" /> Teklifler
          </span>
          <ArrowUpRight className="h-4 w-4 text-slate-400" />
        </button>
        <button
          onClick={() => onNavigate("messages")}
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-indigo-200"
        >
          <span className="inline-flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-indigo-600" /> Yorumlar
          </span>
          <ArrowUpRight className="h-4 w-4 text-slate-400" />
        </button>
      </div>

      {/* Mağaza Durumu Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Store className="h-4 w-4 text-slate-500" /> Mağaza durumu
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate("accounts")}
              className="text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              Hesaplarım
            </button>
            <button
              onClick={() => toast.success("Mağaza durumu yenilendi.")}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900">
              {isDemo ? "demo_magaza" : "Ana Mağaza"}
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Bağlı
            </span>
          </div>
          <div className="flex items-center gap-8 text-center">
            <div>
              <p className="text-[11px] text-slate-400">Açık teklif</p>
              <p className="text-base font-extrabold text-slate-900">0</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Yanıtsız yorum</p>
              <p className="text-base font-extrabold text-slate-900">{isDemo ? 2 : 0}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Hata · 24 sa.</p>
              <p className="text-base font-extrabold text-rose-600">{isDemo ? 1 : 0}</p>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-500">
          Son 24 saatte teklif hatası {isDemo ? 1 : 0} · Yorum hatası 0 · Belirsiz yanıt 0
        </div>
      </div>

      {/* Soft Red Alert Banner */}
      {showErrorBanner && isDemo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/70 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">1 otomasyon durdu</p>
              <p className="text-[11px] text-rose-600">Teklif Kuralları · Kategori eksik</p>
            </div>
          </div>
          <button
            onClick={() => setShowErrorBanner(false)}
            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <X className="h-3.5 w-3.5" /> Temizle
          </button>
        </div>
      )}

      {/* 2-Column Automation Selector + Calendar Detail */}
      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
        <div className="space-y-3">
          {automations.map((auto) => {
            const isSelected = selectedAuto === auto.id;
            const isOn = toggles[auto.id];
            return (
              <div
                key={auto.id}
                onClick={() => setSelectedAuto(auto.id)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                  isSelected
                    ? "border-[#4F46E5] bg-white shadow-sm ring-2 ring-[#4F46E5]/10"
                    : "border-slate-200/80 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${auto.color}`}>
                    <auto.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{auto.title}</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Clock className="h-3 w-3" /> {auto.sub}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isOn ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isOn ? "Açık" : "Kapalı"}
                  </span>
                  <button
                    onClick={() => {
                      setToggles((prev) => ({ ...prev, [auto.id]: !prev[auto.id] }));
                      toast.success(`${auto.title} ${!isOn ? "açıldı" : "kapatıldı"}.`);
                    }}
                    className={`relative h-5 w-9 rounded-full transition ${
                      isOn ? "bg-emerald-500" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition ${
                        isOn ? "left-4.5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Detail Panel with Interactive Calendar */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                ÜRÜN YÖNETİMİ
              </span>
              <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
                Otomatik Ürün Yükleme Takvimi
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Belirlediğin tarih ve saatte hazırladığın ürünleri Dolap & Gardrops hesaplarına otomatik yükler.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toast.success("Takvim yenilendi.")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Yenile
              </button>
              <button
                onClick={handleAddPlan}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#4338CA]"
              >
                <Plus className="h-3.5 w-3.5" /> Yeni Plan
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <button className="rounded-lg p-1 text-slate-400 hover:bg-white">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold text-slate-900">Aralık 2026</span>
              <button className="rounded-lg p-1 text-slate-400 hover:bg-white">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
              {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const isSelected = day === selectedDay;
                const hasPlan = scheduledDays.includes(day);
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`relative flex h-9 flex-col items-center justify-center rounded-xl font-semibold transition ${
                      isSelected
                        ? "border border-[#4F46E5] bg-indigo-50 text-[#4F46E5]"
                        : "text-slate-700 hover:bg-white"
                    }`}
                  >
                    {day}
                    {hasPlan && (
                      <span className="absolute bottom-1 h-1 w-1 rounded-full bg-emerald-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* İŞLEM GÜNLÜĞÜ (Undoable Audit Log) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold tracking-tight text-slate-900">İŞLEM GÜNLÜĞÜ</h3>
            <p className="text-xs text-slate-500">
              Sistemin ve senin yaptığın işlemler tek akışta, geri alınabilir
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            {[
              { id: "today", label: "Bugün" },
              { id: "3d", label: "3 gün" },
              { id: "7d", label: "7 gün" },
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setLogRange(r.id as "today" | "3d" | "7d")}
                className={`rounded-lg px-3 py-1 transition ${
                  logRange === r.id ? "bg-sky-100 text-sky-900" : "text-slate-500"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {logs.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Henüz otomasyon işlem kaydı yok.
            </div>
          ) : (
            logs.map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className={`text-xs font-bold ${entry.undone ? "text-slate-400 line-through" : "text-slate-900"}`}>
                    {entry.title}
                  </p>
                  {entry.actor === "SEN" && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                      SEN
                    </span>
                  )}
                  {entry.undone && (
                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                      Geri Alındı
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">{entry.category}</p>
              </div>
              <div className="flex items-center gap-3">
                {entry.undoable && !entry.undone && (
                  <button
                    onClick={() => handleUndo(entry.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1E293B] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3 w-3" /> Geri Al
                  </button>
                )}
                <span className="text-[11px] text-slate-400">{entry.time}</span>
              </div>
            </div>
            ))
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
          <span>Otomasyon kuralları her 5 dakikada bir otomatik kontrol edilir.</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-600">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> Sistem çalışıyor
          </span>
        </div>
      </div>
    </div>
  );
}
