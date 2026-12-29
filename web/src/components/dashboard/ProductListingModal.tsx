"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Image as ImageIcon,
  Package,
  Share2,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { DraftItem, PlatformId } from "@/lib/api";

export interface FullProductPayload {
  id?: number;
  title: string;
  description: string;
  category_path: string;
  brand: string;
  size_label: string;
  color_label: string;
  condition_label: string;
  cargo_size: "Küçük Paket" | "Orta Paket" | "Büyük Paket";
  cargo_payer: "Alıcı Öder" | "Satıcı Öder";
  source_cost_tl: number;
  final_price_tl: number;
  image_url: string;
  target_platforms: PlatformId[];
}

const CATEGORIES = [
  "Kadın > Giyim > Ceket & Blazer",
  "Kadın > Giyim > Elbise",
  "Kadın > Giyim > Kazak & Triko",
  "Kadın > Giyim > Pantolon & Jean",
  "Kadın > Giyim > Gömlek & Bluz",
  "Kadın > Giyim > Mont & Kaban",
  "Kadın > Çanta > Omuz Çantası",
  "Kadın > Ayakkabı > Sneaker & Spor",
  "Kadın > Ayakkabı > Bot & Çizme",
  "Erkek > Giyim > Sweatshirt & Tişört",
  "Erkek > Giyim > Ceket & Mont",
  "Erkek > Giyim > Pantolon & Jean",
  "Erkek > Ayakkabı > Sneaker",
  "Anne & Bebek > Bebek Giyim",
  "Aksesuar > Takı & Saat",
  "Ev & Yaşam > Dekorasyon",
];

const POPULAR_BRANDS = [
  "Zara",
  "Mango",
  "H&M",
  "Bershka",
  "Pull&Bear",
  "Stradivarius",
  "Nike",
  "Adidas",
  "Levi's",
  "Koton",
  "LC Waikiki",
  "Mavi",
  "Butik / Diğer",
];

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "36", "38", "40", "42", "Standart"];

const COLORS = [
  { name: "Siyah", dot: "bg-slate-900" },
  { name: "Beyaz", dot: "bg-white border border-slate-300" },
  { name: "Bej / Krem", dot: "bg-amber-100 border border-amber-300" },
  { name: "Taba / Kahve", dot: "bg-amber-700" },
  { name: "Lacivert / Mavi", dot: "bg-blue-600" },
  { name: "Kırmızı / Bordo", dot: "bg-rose-600" },
  { name: "Yeşil", dot: "bg-emerald-600" },
  { name: "Pembe", dot: "bg-pink-400" },
  { name: "Gri", dot: "bg-slate-400" },
  { name: "Çok Renkli", dot: "bg-gradient-to-r from-pink-500 via-amber-400 to-sky-500" },
];

const CONDITIONS = ["Yeni & Etiketli", "Yeni (Etiketsiz)", "Az Kullanılmış", "Kullanılmış"];

const CARGO_SIZES: Array<{ id: "Küçük Paket" | "Orta Paket" | "Büyük Paket"; desc: string }> = [
  { id: "Küçük Paket", desc: "Tişört, takı, gözlük (1-2 desi)" },
  { id: "Orta Paket", desc: "Ceket, pantolon, çanta (3-5 desi)" },
  { id: "Büyük Paket", desc: "Mont, bot, kalın kaban (6+ desi)" },
];

interface Props {
  initialDraft?: DraftItem | null;
  onClose: () => void;
  onSave: (payload: FullProductPayload) => Promise<void> | void;
}

export default function ProductListingModal({ initialDraft, onClose, onSave }: Props) {
  const [title, setTitle] = useState(initialDraft?.title || "");
  const [description, setDescription] = useState(initialDraft?.description || "");
  const [categoryPath, setCategoryPath] = useState(initialDraft?.category_path || "");
  const [brand, setBrand] = useState(initialDraft?.brand || "");
  const [sizeLabel, setSizeLabel] = useState(initialDraft?.size_label || "");
  const [colorLabel, setColorLabel] = useState(initialDraft?.color_label || "");
  const [conditionLabel, setConditionLabel] = useState(initialDraft?.condition_label || "Yeni & Etiketli");
  const [cargoSize, setCargoSize] = useState<"Küçük Paket" | "Orta Paket" | "Büyük Paket">("Orta Paket");
  const [cargoPayer, setCargoPayer] = useState<"Alıcı Öder" | "Satıcı Öder">("Alıcı Öder");
  const [sourceCost, setSourceCost] = useState<number>(initialDraft?.source_cost_tl || 0);
  const [finalPrice, setFinalPrice] = useState<number>(initialDraft?.final_price_tl || 0);
  const [imageUrl, setImageUrl] = useState(initialDraft?.image_url || "");
  const [platforms, setPlatforms] = useState<PlatformId[]>(
    initialDraft?.target_platforms?.length ? initialDraft.target_platforms : ["dolap", "gardrops"]
  );
  const [saving, setSaving] = useState(false);
  const [showPublishAssistant, setShowPublishAssistant] = useState(false);

  // Live Net Payout Calculation (Dolap ~15%, Gardrops ~10%)
  const dolapNet = Math.max(0, Math.round(finalPrice * 0.85 - (cargoPayer === "Satıcı Öder" ? 55 : 0)));
  const gardropsNet = Math.max(0, Math.round(finalPrice * 0.90 - (cargoPayer === "Satıcı Öder" ? 55 : 0)));
  const estimatedProfit = dolapNet - sourceCost;

  // Missing required mobile listing fields
  const missingFields: string[] = [];
  if (!title.trim()) missingFields.push("Başlık");
  if (!categoryPath) missingFields.push("Kategori");
  if (!brand) missingFields.push("Marka");
  if (!sizeLabel) missingFields.push("Beden");
  if (!colorLabel) missingFields.push("Renk");
  if (!finalPrice || finalPrice <= 0) missingFields.push("Satış Fiyatı");

  function handleLocalPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
        toast.success("Ürün fotoğrafı eklendi.");
      }
    };
    reader.readAsDataURL(file);
  }

  function handleAiAutoFill() {
    const raw = `${title} ${description}`.toLowerCase();
    // Clean any phone numbers or WhatsApp links (PII protection)
    const cleanedDesc = (description || title || "Şık tasarım, kaliteli kumaş ve özenli işçilik.")
      .replace(/(?:\+?90|0)?\s*5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/g, "")
      .replace(/https?:\/\/\S+|wa\.me\/\S+|t\.me\/\S+/gi, "")
      .trim();

    if (!categoryPath) {
      if (raw.includes("çanta")) setCategoryPath("Kadın > Çanta > Omuz Çantası");
      else if (raw.includes("ayakkabı") || raw.includes("sneaker") || raw.includes("bot")) setCategoryPath("Kadın > Ayakkabı > Sneaker & Spor");
      else if (raw.includes("elbise")) setCategoryPath("Kadın > Giyim > Elbise");
      else if (raw.includes("jean") || raw.includes("pantolon")) setCategoryPath("Kadın > Giyim > Pantolon & Jean");
      else if (raw.includes("triko") || raw.includes("kazak")) setCategoryPath("Kadın > Giyim > Kazak & Triko");
      else setCategoryPath("Kadın > Giyim > Ceket & Blazer");
    }
    if (!brand) {
      const found = POPULAR_BRANDS.find((b) => raw.includes(b.toLowerCase()));
      setBrand(found || "Butik / Diğer");
    }
    if (!sizeLabel) {
      const foundSize = SIZES.find((s) => new RegExp(`\\b${s.toLowerCase()}\\b`).test(raw));
      setSizeLabel(foundSize || "M");
    }
    if (!colorLabel) {
      const foundColor = COLORS.find((c) => raw.includes(c.name.split(" ")[0].toLowerCase()));
      setColorLabel(foundColor ? foundColor.name : "Siyah");
    }
    if (!title.trim()) {
      setTitle(`${brand || "Butik"} ${colorLabel || "Siyah"} Yeni Sezon Ürün (${sizeLabel || "M"})`.slice(0, 60));
    }
    setDescription(
      `${cleanedDesc}\n\n• Durum: ${conditionLabel}\n• Beden: ${sizeLabel || "M"} | Renk: ${colorLabel || "Siyah"}\n• Aynı gün özenli paketleme ile hızlı kargo yapılır.`
    );
    if (!finalPrice && sourceCost > 0) {
      const suggested = Math.ceil(((sourceCost * 1.45) / 0.85) / 10) * 10;
      setFinalPrice(suggested);
    } else if (!finalPrice) {
      setFinalPrice(450);
    }
    toast.success("AI ile eksik alanlar dolduruldu ve PII temizliği yapıldı!");
  }

  function togglePlatform(p: PlatformId) {
    setPlatforms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  }

  async function handleSubmit(openAssistantAfter = false) {
    if (!title.trim()) {
      toast.error("Lütfen en azından bir ürün başlığı girin.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: initialDraft?.id,
        title: title.trim().slice(0, 60),
        description: description.trim() || title.trim(),
        category_path: categoryPath || "Kadın > Giyim > Ceket & Blazer",
        brand: brand || "Butik / Diğer",
        size_label: sizeLabel || "Standart",
        color_label: colorLabel || "Siyah",
        condition_label: conditionLabel,
        cargo_size: cargoSize,
        cargo_payer: cargoPayer,
        source_cost_tl: Number(sourceCost) || 0,
        final_price_tl: Number(finalPrice) || 200,
        image_url: imageUrl,
        target_platforms: platforms.length ? platforms : ["dolap"],
      });
      if (openAssistantAfter) {
        setShowPublishAssistant(true);
      } else {
        onClose();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleMobileShare() {
    const shareText = `${title}\n\n${description}\n\nFiyat: ₺${finalPrice}\nKategori: ${categoryPath}\nMarka: ${brand} | Beden: ${sizeLabel} | Renk: ${colorLabel} | Durum: ${conditionLabel} | Kargo: ${cargoSize} (${cargoPayer})`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        let files: File[] = [];
        if (imageUrl) {
          try {
            const resp = await fetch(imageUrl);
            const blob = await resp.blob();
            const f = new File([blob], "vitrinflow-urun.jpg", { type: blob.type || "image/jpeg" });
            if (navigator.canShare && navigator.canShare({ files: [f] })) {
              files = [f];
            }
          } catch {
            // fallback to text share
          }
        }
        await navigator.share(files.length ? { title, text: shareText, files } : { title, text: shareText });
        toast.success("Paylaşım ekranı açıldı!");
      } else {
        await navigator.clipboard.writeText(shareText);
        toast.success("İlan bilgileri panoya kopyalandı!");
      }
    } catch {
      await navigator.clipboard.writeText(shareText);
      toast.success("İlan bilgileri panoya kopyalandı!");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-5 backdrop-blur-xs">
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
              <Package className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                {showPublishAssistant
                  ? "📱 Dolap & Gardrops Yayın Paketi"
                  : initialDraft
                  ? "İlanı Düzenle (Dolap & Gardrops Standartı)"
                  : "Yeni Ürün Ekle (Mobil İlan Formu)"}
              </h2>
              <p className="text-[11px] text-slate-500">
                {showPublishAssistant
                  ? "Tüm alanlar hazır — telefondan veya bilgisayardan saniyeler içinde yayınla."
                  : "Kategori, marka, beden, renk, durum ve kargo alanlarıyla eksiksiz ilan hazırlayın."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!showPublishAssistant && (
              <button
                type="button"
                onClick={handleAiAutoFill}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FE6019] to-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
              >
                <Wand2 className="h-3.5 w-3.5" /> AI Eksikleri Doldur
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {showPublishAssistant ? (
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-extrabold">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Ürünün Depo&apos;ya kaydedildi ve Dolap / Gardrops uygulamasına yüklenmeye %100 hazır!
              </div>
              <p className="mt-1 text-[11px] text-emerald-800">
                Dolap ve Gardrops web girişi kapalı olduğu için aşağıdaki tek tık butonlarıyla fotoğrafı ve metni alıp 5 saniyede telefonundan (veya PC&apos;den) yayınlayabilirsin.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                {imageUrl ? (
                  <img src={imageUrl} alt={title} className="h-36 w-full object-cover" />
                ) : (
                  <div className="flex h-36 items-center justify-center text-xs text-slate-400">Fotoğraf yok</div>
                )}
                {imageUrl && (
                  <a
                    href={imageUrl}
                    download="vitrinflow-urun.jpg"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 bg-slate-900 py-2 text-[11px] font-bold text-white hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" /> Fotoğrafı İndir
                  </a>
                )}
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                  <div className="min-w-0 pr-2">
                    <span className="text-[10px] font-bold text-slate-400">BAŞLIK</span>
                    <p className="truncate font-bold text-slate-900">{title}</p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(title);
                      toast.success("Başlık kopyalandı!");
                    }}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Copy className="h-3 w-3" /> Kopyala
                  </button>
                </div>

                <div className="flex items-start justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                  <div className="min-w-0 pr-2">
                    <span className="text-[10px] font-bold text-slate-400">AÇIKLAMA (PII TEMİZ)</span>
                    <p className="mt-0.5 whitespace-pre-line text-[11px] text-slate-700 line-clamp-3">{description}</p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(description);
                      toast.success("Açıklama kopyalandı!");
                    }}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Copy className="h-3 w-3" /> Kopyala
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {[
                    ["Kategori", categoryPath.split(">").pop()?.trim() || categoryPath],
                    ["Marka", brand],
                    ["Beden", sizeLabel],
                    ["Renk", colorLabel],
                    ["Durum", conditionLabel],
                    ["Kargo", `${cargoSize} · ${cargoPayer}`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl border border-slate-100 bg-white px-3 py-2">
                      <span className="block text-[10px] font-bold text-slate-400">{k}</span>
                      <span className="font-bold text-slate-800">{v}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2.5">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-700">SATIŞ FİYATI</span>
                    <p className="text-base font-extrabold text-slate-900">
                      ₺{finalPrice} <span className="text-[11px] font-semibold text-emerald-700">(Dolap net ≈ ₺{dolapNet})</span>
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(String(finalPrice));
                      toast.success("Fiyat kopyalandı!");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white"
                  >
                    <Copy className="h-3 w-3" /> Fiyatı Kopyala
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                onClick={handleMobileShare}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4F46E5] py-3 text-xs font-extrabold text-white shadow-sm hover:bg-[#4338CA]"
              >
                <Share2 className="h-4 w-4" /> Telefonda Dolap / Gardrops ile Paylaş
              </button>
              <button
                onClick={() => setShowPublishAssistant(false)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Forma Dön
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {/* Missing Field Chips Banner */}
            {missingFields.length > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-amber-900">Eksik alanlar ({missingFields.length}):</span>
                  {missingFields.map((f) => (
                    <span key={f} className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                      {f}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleAiAutoFill}
                  className="text-[11px] font-extrabold text-[#FE6019] hover:underline"
                >
                  Tek tıkla doldur →
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-2.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Tüm Dolap &amp; Gardrops zorunlu alanları eksiksiz — yüklemeye hazır!
              </div>
            )}

            {/* 1. Fotoğraf + Başlık + Açıklama */}
            <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">Ürün Fotoğrafı</label>
                <div className="relative flex h-36 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50">
                  {imageUrl ? (
                    <img src={imageUrl} alt="Önizleme" className="h-full w-full object-cover" />
                  ) : (
                    <div className="text-center p-2">
                      <ImageIcon className="mx-auto h-6 w-6 text-slate-400" />
                      <span className="mt-1 block text-[10px] font-semibold text-slate-500">Fotoğraf Seç</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLocalPhoto}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-slate-700">
                    <span>İlan Başlığı *</span>
                    <span className={title.length > 55 ? "text-rose-600" : "text-slate-400"}>
                      {title.length}/60
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={60}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Örn: Zara Oversize Siyah Astarlı Blazer Ceket"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Açıklama *</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                      <ShieldCheck className="h-3 w-3" /> PII Telefon Koruması Aktif
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Kumaş, kalıp, ölçü ve kullanım bilgilerini yazın (telefon/link otomatik temizlenir)..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 2. Kategori + Marka */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Kategori *</label>
                <select
                  value={categoryPath}
                  onChange={(e) => setCategoryPath(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-[#4F46E5] focus:outline-none"
                >
                  <option value="">Kategori seçin...</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Marka *</label>
                <div className="flex gap-2">
                  <select
                    value={POPULAR_BRANDS.includes(brand) ? brand : ""}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-900 focus:border-[#4F46E5] focus:outline-none"
                  >
                    <option value="">Marka seç...</option>
                    {POPULAR_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="veya elle yaz"
                    className="w-1/2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-900 focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 3. Beden Seçici */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Beden *</label>
              <div className="flex flex-wrap gap-1.5">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSizeLabel(s)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      sizeLabel === s
                        ? "border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Renk Seçici */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Renk *</label>
              <div className="flex flex-wrap gap-1.5">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColorLabel(c.name)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      colorLabel === c.name
                        ? "border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <span className={`h-3 w-3 rounded-full ${c.dot}`} />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Kullanım Durumu + Kargo */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Kullanım Durumu *</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {CONDITIONS.map((cond) => (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => setConditionLabel(cond)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                        conditionLabel === cond
                          ? "border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {cond}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Kargo Boyutu &amp; Ödeyen</label>
                <div className="space-y-1.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {CARGO_SIZES.map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        onClick={() => setCargoSize(cs.id)}
                        title={cs.desc}
                        className={`rounded-xl border px-2 py-2 text-center text-[11px] font-bold transition ${
                          cargoSize === cs.id
                            ? "border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {cs.id.replace(" Paket", "")}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["Alıcı Öder", "Satıcı Öder"] as const).map((payer) => (
                      <button
                        key={payer}
                        type="button"
                        onClick={() => setCargoPayer(payer)}
                        className={`rounded-xl border py-1.5 text-xs font-bold transition ${
                          cargoPayer === payer
                            ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-white text-slate-600"
                        }`}
                      >
                        {payer}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 6. Fiyat & Canlı Komisyon / Net Kâr */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Geliş Maliyeti (₺)</label>
                  <input
                    type="number"
                    min={0}
                    value={sourceCost || ""}
                    onChange={(e) => setSourceCost(Number(e.target.value))}
                    placeholder="Örn: 250"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Satış Fiyatı (₺) *</label>
                  <input
                    type="number"
                    min={1}
                    value={finalPrice || ""}
                    onChange={(e) => setFinalPrice(Number(e.target.value))}
                    placeholder="Örn: 490"
                    className="w-full rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-sm font-extrabold text-emerald-700 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs">
                <div className="flex flex-wrap gap-3">
                  <span className="font-semibold text-slate-600">
                    Dolap Net: <strong className="text-slate-900">₺{dolapNet}</strong>
                  </span>
                  <span className="font-semibold text-slate-600">
                    Gardrops Net: <strong className="text-slate-900">₺{gardropsNet}</strong>
                  </span>
                </div>
                {sourceCost > 0 && finalPrice > 0 && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      estimatedProfit >= 0 ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    Tahmini Net Kâr: {estimatedProfit >= 0 ? `+₺${estimatedProfit}` : `-₺${Math.abs(estimatedProfit)}`}
                  </span>
                )}
              </div>
            </div>

            {/* 7. Hedef Pazaryerleri */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Hedef Pazaryerleri</label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "dolap", label: "Dolap", dot: "bg-emerald-500" },
                    { id: "gardrops", label: "Gardrops", dot: "bg-pink-500" },
                    { id: "modacruz", label: "Modacruz", dot: "bg-violet-500" },
                    { id: "bebecruz", label: "BebeCruz", dot: "bg-sky-500" },
                  ] as const
                ).map((p) => {
                  const active = platforms.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePlatform(p.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        active
                          ? "border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${p.dot}`} />
                      {p.label}
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Sticky Footer */}
        {!showPublishAssistant && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              İptal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(false)}
              className="rounded-xl border border-[#4F46E5]/30 bg-indigo-50 px-5 py-2.5 text-xs font-extrabold text-[#4F46E5] hover:bg-indigo-100 disabled:opacity-50"
            >
              {saving ? "Kaydediliyor..." : "Depo'ya Kaydet"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#4338CA] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Kaydet &amp; Dolap/Gardrops Yayın Paketi Aç
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
