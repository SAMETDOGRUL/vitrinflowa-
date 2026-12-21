"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
  Send,
  BarChart3,
  Clock,
  GitBranch,
  TrendingUp,
  XCircle,
  ChevronDown,
  Star,
} from "lucide-react";

const PLANS = [
  {
    name: "Başlangıç",
    monthly: 499,
    yearly: 399,
    desc: "Yeni başlayan butikler ve bireysel satıcılar için.",
    features: [
      "150 Aylık AI İlan Kotası",
      "1 Çift Mağaza (Dolap + Gardrops)",
      "Kendi Telegram Hesabı Bağlantısı",
      "Standart Anti-Ban Jitter",
      "Web Dashboard & Tek Tık Onay",
    ],
    cta: "Başlangıç ile Başla",
    highlighted: false,
  },
  {
    name: "Büyüme / Pro",
    monthly: 1290,
    yearly: 1030,
    desc: "Düzenli stok giren butikler için en popüler paket.",
    features: [
      "1.000 Aylık AI İlan Kotası",
      "3 Çift Mağaza (6 Hesap)",
      "Hesaba Özel TR Residential Proxy",
      "Dinamik Komisyon + Net Kâr Motoru",
      "Tiptap Editör & Kanban Toplu Onay",
      "3 Ekip Üyesi (RBAC)",
    ],
    cta: "14 Gün Ücretsiz Dene",
    highlighted: true,
  },
  {
    name: "Ajans / Scale",
    monthly: 3490,
    yearly: 2790,
    desc: "Yüksek hacimli mağazalar ve çoklu hesap ajansları için.",
    features: [
      "5.000+ Aylık AI İlan Kotası",
      "15 Çift Mağaza (30 Hesap)",
      "Dedicated Bulut Worker Havuzu",
      "Otomatik Onay (Auto-Approve)",
      "Sınırsız Ekip + Audit Log + API",
    ],
    cta: "Scale Paketine Geç",
    highlighted: false,
  },
];

const FEATURE_TABS = [
  {
    id: "telegram",
    label: "01. Özel Telegram Grupları",
    title: "Davetli Toptancı Gruplarınızı Tek Ekranda Görün",
    desc: "Kendi Telegram hesabınızı telefon + 5 haneli kodla bağlayın. Üye olduğunuz tüm özel toptancı grupları ve gerçek ürün fotoğrafları anında Dashboard'a düşsün.",
    bullets: [
      "Sadece gerçek ürün fotoğrafı olan paylaşımlar filtrelenir",
      "Sohbet mesajları ('günaydın', 'tükendi') otomatik elenir",
      "Her kullanıcı için %100 izole Telegram oturumu",
    ],
  },
  {
    id: "ai",
    label: "02. AI Vision & Net Kâr",
    title: "SEO Başlık, Temiz Açıklama ve Komisyonlu Fiyat",
    desc: "Yapay zeka toptancı dilini temizler, marka güvenliğini korur ve Dolap (%15) + Gardrops (%12) komisyonlarını ekleyerek hedef net kârınızı garantiye alır.",
    bullets: [
      "60 karakter SEO uyumlu başlık ve samimi alıcı açıklaması",
      "Geliş maliyeti + kargo + komisyon dahil otomatik yuvarlama",
      "Tiptap yan panel editörü ile saniyeler içinde son dokunuş",
    ],
  },
  {
    id: "publish",
    label: "03. Dolap & Gardrops Oto Yayın",
    title: "Bilgisayarınız Kapalıyken Bile 7/24 Güvenli Yayın",
    desc: "Her mağaza hesabınız ayrı TR residential proxy ve rastgele 30–75 sn jitter aralığıyla çalışır. Eklenti kurulumu gerekmez.",
    bullets: [
      "Dashboard içinden direkt Dolap & Gardrops oturum bağlama",
      "Hesap bazlı günlük anti-ban limiti ve tek tıkla duraklatma",
      "Adil kuyruk (Fair-Share) ile kesintisiz çoklu mağaza yayını",
    ],
  },
];

const TESTIMONIALS = [
  {
    name: "Merve K.",
    role: "Butik Sahibi • İstanbul",
    quote:
      "Eskiden Merter gruplarından 40 ürün seçip Dolap'a girmek bütün akşamımı alıyordu. Şimdi 10 dakikada hem Dolap'a hem Gardrops'a yüklüyorum.",
  },
  {
    name: "Emre T.",
    role: "Çoklu Mağaza Yöneticisi",
    quote:
      "Komisyon ve kargo hesabını otomatik yapması bile tek başına parasını çıkarıyor. Artık hiçbir üründe zararına satış yapmıyoruz.",
  },
  {
    name: "Selin A.",
    role: "Vintage & Çanta Mağazası",
    quote:
      "Toptancı gruplarındaki sohbet mesajlarını eleyip sadece gerçek ürün fotoğraflarını getirmesi harika bir zaman tasarrufu.",
  },
];

const FAQS = [
  {
    q: "Bilgisayarımın açık kalması veya eklenti kurmam gerekiyor mu?",
    a: "Hayır. VitrinFlow AI %100 bulut tabanlı bir SaaS platformudur. Tüm AI işleme ve Dolap/Gardrops yükleme adımları bulutta 7/24 otomatik çalışır.",
  },
  {
    q: "Özel/davetli toptancı Telegram gruplarımı görebilir miyim?",
    a: "Evet! Kendi Telegram hesabınızı telefon + 5 haneli kod (ve varsa 2FA şifresi) ile bağladığınızda üye olduğunuz tüm özel gruplar doğrudan Dashboard'da listelenir.",
  },
  {
    q: "Kullanıcı verileri ve Telegram grupları birbirine karışır mı?",
    a: "Kesinlikle hayır. Her kullanıcı kendi izole oturum dosyasına ve veri alanına sahiptir; hiçbir kullanıcı başka bir kullanıcının gruplarını veya mağazalarını göremez.",
  },
];

export default function LandingPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [activeFeature, setActiveFeature] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const currentTab = FEATURE_TABS[activeFeature];

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      {/* Pinwheel + shadcn Navbar */}
      <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-zinc-900">
              VitrinFlow <span className="text-orange-600">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-medium text-zinc-600 md:flex">
            <a href="#ozellikler" className="hover:text-zinc-900 transition">
              Özellikler
            </a>
            <a href="#karsilastirma" className="hover:text-zinc-900 transition">
              Karşılaştırma
            </a>
            <a href="#fiyatlandirma" className="hover:text-zinc-900 transition">
              Fiyatlandırma
            </a>
            <a href="#sss" className="hover:text-zinc-900 transition">
              SSS
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 transition"
            >
              Giriş Yap
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition shadow-sm"
            >
              Canlı Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Pinwheel Warm Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-50/70 via-white to-white pt-20 pb-24">
        <div className="pointer-events-none absolute inset-0 bg-fine-grid opacity-60" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-1.5 text-xs font-semibold text-zinc-700 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Tam Bulut SaaS • Eklenti Yok • Özel Telegram Grupları Destekli
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-6xl leading-[1.08]">
              Telegram&apos;dan Seç, Yapay Zeka Hazırlasın,{" "}
              <span className="bg-gradient-to-r from-orange-600 via-rose-500 to-indigo-600 bg-clip-text text-transparent">
                Dolap &amp; Gardrops&apos;a
              </span>{" "}
              Otomatik Yüklesin
            </h1>
            <p className="mt-6 text-base text-zinc-600 sm:text-lg leading-relaxed max-w-2xl mx-auto">
              Üye olduğunuz özel toptancı Telegram gruplarındaki ürünleri tek tıkla seçin.
              VitrinFlow AI başlık, SEO açıklama ve komisyonlu net kâr fiyatını üretsin; tüm
              mağazalarınıza saniyeler içinde yayınlasın.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-zinc-900 px-7 py-3.5 text-sm font-semibold text-white hover:bg-zinc-800 transition shadow-lg shadow-zinc-900/15"
              >
                Dashboard&apos;u Canlı İncele
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-7 py-3.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 transition shadow-xs"
              >
                14 Gün Ücretsiz Başla
              </Link>
            </div>
          </div>

          {/* 21st.dev + xyflow Visual Pipeline Card */}
          <div className="mx-auto mt-16 max-w-6xl rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-xl shadow-zinc-200/50">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                <GitBranch className="h-4 w-4 text-orange-600" />
                Canlı Otomasyon Akışı
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Ort. İşlem: 4.2 sn
                </span>
                <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700">
                  %100 Kullanıcı İzolasyonu
                </span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4 items-stretch">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-600">
                    <Send className="h-3.5 w-3.5" /> 01. Telegram
                  </span>
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                </div>
                <p className="mt-3 rounded-lg border border-zinc-200 bg-white p-2.5 text-xs text-zinc-700 font-mono leading-relaxed">
                  &quot;Kruvaze siyah blazer ceket M beden, geliş 380 TL&quot;
                </p>
                <div className="mt-2.5 text-[11px] text-zinc-500">Özel gruptan fotoğraf çekildi</div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600">
                    <Bot className="h-3.5 w-3.5" /> 02. AI Vision
                  </span>
                  <span className="rounded bg-orange-50 border border-orange-200 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700">
                    %95 Güven
                  </span>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-zinc-700">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    SEO Başlık (46/60 krk)
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    Kategori &amp; Beden Eşleşti
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    Marka Güvenliği: Temiz
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    <TrendingUp className="h-3.5 w-3.5" /> 03. Net Kâr
                  </span>
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                </div>
                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-zinc-500">
                    <span>Geliş Maliyeti</span>
                    <span>₺380</span>
                  </div>
                  <div className="flex justify-between text-zinc-500">
                    <span>Komisyon + Kargo</span>
                    <span>+%15 + ₺45</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-zinc-200 pt-2 font-bold text-emerald-600">
                    <span>Satış Fiyatı</span>
                    <span>₺690</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                    <Layers className="h-3.5 w-3.5" /> 04. Oto Yayın
                  </span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-2.5 py-2">
                    <span className="font-medium text-zinc-800">Dolap</span>
                    <span className="text-emerald-600 font-semibold">Yayında ✓</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-2.5 py-2">
                    <span className="font-medium text-zinc-800">Gardrops</span>
                    <span className="text-orange-600 font-semibold">Yükleniyor…</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pinwheel Interactive Feature Tabs */}
      <section id="ozellikler" className="border-t border-zinc-200/80 bg-zinc-50/60 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Tek Panelden Uçtan Uca Mağaza Otomasyonu
            </h2>
            <p className="mt-3 text-sm text-zinc-600">
              Ürün seçiminden fiyatlandırmaya, çoklu mağaza yayınından kuyruk yönetimine kadar her
              şey tek yerde.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {FEATURE_TABS.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setActiveFeature(i)}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                  activeFeature === i
                    ? "bg-zinc-900 text-white shadow-sm"
                    : "border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm grid gap-8 md:grid-cols-2 items-center">
            <div>
              <h3 className="text-2xl font-bold text-zinc-900">{currentTab.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">{currentTab.desc}</p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-700">
                {currentTab.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-orange-600 shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, label: "İzole TR Proxy", val: "Hesap Güvenliği" },
                { icon: BarChart3, label: "Net Kâr Motoru", val: "Komisyon Dahil" },
                { icon: Clock, label: "Hız", val: "4 Saniye / İlan" },
                { icon: Layers, label: "Çoklu Mağaza", val: "30+ Hesap" },
              ].map((c) => (
                <div key={c.label} className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
                  <c.icon className="h-5 w-5 text-orange-600" />
                  <div className="mt-3 text-xs text-zinc-500">{c.label}</div>
                  <div className="mt-0.5 text-sm font-bold text-zinc-900">{c.val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Before / After Comparison */}
      <section id="karsilastirma" className="border-t border-zinc-200/80 bg-white py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-7">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Geleneksel Manuel Yöntem
              </div>
              <div className="mt-2 text-2xl font-bold text-zinc-900">~10 Dakika / Ürün</div>
              <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                {[
                  "Telegram'dan fotoğrafları telefona tek tek indirme",
                  "Başlık, açıklama ve kategori seçimiyle vakit kaybetme",
                  "Komisyon ve kargo hesabında hata yapıp zararına satış",
                  "Dolap ve Gardrops'a aynı ürünü iki kez manuel yükleme",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5">
                    <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border-2 border-zinc-900 bg-white p-7 shadow-lg shadow-zinc-200/60">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                VitrinFlow AI Otomasyonu
              </div>
              <div className="mt-2 text-2xl font-bold text-zinc-900">4 Saniye / Ürün</div>
              <ul className="mt-6 space-y-3 text-sm text-zinc-800">
                {[
                  "Özel Telegram gruplarından gerçek ürün fotoğraflarını seç",
                  "AI Vision başlık, SEO açıklama ve kategoriyi otomatik yazar",
                  "Komisyon + kargo payı dahil net kâr fiyatı anında hesaplanır",
                  "Bulut worker havuzu Dolap & Gardrops'a eşzamanlı yükler",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pinwheel Testimonials */}
      <section className="border-t border-zinc-200/80 bg-zinc-50/60 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-bold text-zinc-900 sm:text-3xl">
            Satıcılar Ne Diyor?
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs"
              >
                <div className="flex gap-0.5 text-orange-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-xs leading-relaxed text-zinc-600">&quot;{t.quote}&quot;</p>
                <div className="mt-5 border-t border-zinc-100 pt-3">
                  <div className="text-xs font-bold text-zinc-900">{t.name}</div>
                  <div className="text-[11px] text-zinc-500">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="fiyatlandirma" className="border-t border-zinc-200/80 bg-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Şeffaf SaaS Paketleri
            </h2>
            <p className="mt-3 text-sm text-zinc-600">
              İstediğiniz zaman yükseltin veya iptal edin.
            </p>
            <div className="mt-6 inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 p-1">
              <button
                onClick={() => setBilling("monthly")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  billing === "monthly" ? "bg-zinc-900 text-white" : "text-zinc-600"
                }`}
              >
                Aylık
              </button>
              <button
                onClick={() => setBilling("yearly")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  billing === "yearly" ? "bg-zinc-900 text-white" : "text-zinc-600"
                }`}
              >
                Yıllık <span className="ml-1 text-emerald-600 font-bold">-%20</span>
              </button>
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const price = billing === "monthly" ? plan.monthly : plan.yearly;
              return (
                <div
                  key={plan.name}
                  className={`flex flex-col rounded-2xl border p-7 bg-white ${
                    plan.highlighted
                      ? "border-2 border-zinc-900 shadow-xl shadow-zinc-200/60"
                      : "border-zinc-200 shadow-xs"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-zinc-900">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700">
                        En Popüler
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">{plan.desc}</p>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-zinc-900">
                      ₺{price.toLocaleString("tr-TR")}
                    </span>
                    <span className="text-xs text-zinc-500">/ay</span>
                  </div>
                  <ul className="mt-7 flex-1 space-y-3 text-xs text-zinc-700">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-zinc-900 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/login"
                    className={`mt-8 block rounded-full py-2.5 text-center text-xs font-semibold transition ${
                      plan.highlighted
                        ? "bg-zinc-900 text-white hover:bg-zinc-800"
                        : "border border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="sss" className="border-t border-zinc-200/80 bg-zinc-50/60 py-24">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-center text-3xl font-bold text-zinc-900">Sık Sorulan Sorular</h2>
          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => (
              <div
                key={item.q}
                className="rounded-xl border border-zinc-200 bg-white overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-zinc-900"
                >
                  {item.q}
                  <ChevronDown
                    className={`h-4 w-4 text-zinc-400 transition ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-zinc-100 px-5 py-4 text-xs leading-relaxed text-zinc-600">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Warm Gradient CTA Banner (Pinwheel signature) */}
      <section className="border-t border-zinc-200/80 bg-white py-20">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <div className="rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 p-10 sm:p-14 text-white shadow-2xl">
            <h2 className="text-3xl font-bold">Mağazanızı Bugün Otomatiğe Bağlayın</h2>
            <p className="mt-3 text-sm text-zinc-300 max-w-xl mx-auto">
              3 dakikada Telegram hesabınızı bağlayın, ilk AI ilanınızı saniyeler içinde yayınlayın.
            </p>
            <Link
              href="/dashboard"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 transition shadow-md"
            >
              Ücretsiz Denemeyi Başlat
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white py-10 text-xs text-zinc-500">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© {new Date().getFullYear()} VitrinFlow AI. Tüm hakları saklıdır.</span>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-zinc-900">
              Dashboard
            </Link>
            <Link href="/login" className="hover:text-zinc-900">
              Giriş Yap
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
