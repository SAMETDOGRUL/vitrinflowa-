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
  Zap,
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
      "Merkezi SaaS Telegram Botu",
      "Standart Anti-Ban Jitter",
      "Telegram Kartından Tek Tık Onay",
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
      "Web Taslak Editörü & Toplu Onay",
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
      "Otomatik Onay (Auto-Approve) Kuralları",
      "Sınırsız Ekip + Audit Log + API",
    ],
    cta: "Scale Paketine Geç",
    highlighted: false,
  },
];

const FAQS = [
  {
    q: "Bilgisayarımın açık kalması veya eklenti kurmam gerekiyor mu?",
    a: "Hayır. VitrinFlow AI %100 bulut tabanlı bir SaaS platformudur. Telegram'dan ürünü ilettiğinizde tüm AI işleme ve Dolap/Gardrops yükleme adımları bulut worker havuzumuzda 7/24 otomatik çalışır.",
  },
  {
    q: "Dolap ve Gardrops hesaplarım güvende mi?",
    a: "Her mağaza hesabınız ayrı TR residential proxy, benzersiz tarayıcı parmak izi ve rastgele 30–75 saniye jitter aralığıyla çalışır. Olası bir oturum veya doğrulama ekranında ilgili hesap otomatik duraklatılır.",
  },
  {
    q: "Komisyon ve kargo kesintilerini nasıl hesaplıyor?",
    a: "Geliş fiyatınızı girdiğinizde Dolap (%15) ve Gardrops (%12) komisyon oranları ile kargo payını formüle otomatik dahil ederek hedeflediğiniz net kârı koruyan satış fiyatını üretir.",
  },
];

export default function LandingPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 shadow-sm shadow-indigo-600/25">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              VitrinFlow <span className="text-indigo-600">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-xs font-medium text-slate-600 md:flex">
            <a href="#akis" className="hover:text-slate-900 transition">
              Otomasyon Akışı
            </a>
            <a href="#karsilastirma" className="hover:text-slate-900 transition">
              Neden VitrinFlow?
            </a>
            <a href="#fiyatlandirma" className="hover:text-slate-900 transition">
              Fiyatlandırma
            </a>
            <a href="#sss" className="hover:text-slate-900 transition">
              SSS
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition"
            >
              Giriş Yap
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition shadow-sm"
            >
              Canlı Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section (Stripe / Tremor / 21st.dev Light SaaS) */}
      <section className="relative overflow-hidden bg-fine-grid pt-20 pb-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_0%,rgba(99,102,241,0.10),transparent_70%)]" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Tam Bulut SaaS • Eklenti Yok • 7/24 Otomatik Yayın
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl leading-[1.08]">
              Telegram&apos;dan Seç, Yapay Zeka Hazırlasın,{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 bg-clip-text text-transparent">
                Dolap &amp; Gardrops&apos;a
              </span>{" "}
              Otomatik Yüklesin
            </h1>
            <p className="mt-6 text-base text-slate-600 sm:text-lg leading-relaxed max-w-2xl mx-auto">
              Toptancı Telegram gruplarındaki ürün fotoğraflarını ve fiyatlarını tek dokunuşla
              iletin. VitrinFlow AI başlık, açıklama ve komisyonlu net kâr fiyatını üretsin; tüm
              mağazalarınıza saniyeler içinde yayınlasın.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/25"
              >
                Dashboard&apos;u Canlı İncele
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
              >
                14 Gün Ücretsiz Başla
              </Link>
            </div>
          </div>

          {/* xyflow Visual Node Pipeline (Light Canvas) */}
          <div
            id="akis"
            className="mx-auto mt-16 max-w-6xl rounded-2xl border border-slate-200 bg-slate-50/90 p-6 sm:p-8 shadow-xl shadow-slate-200/60 bg-dot-grid"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <GitBranch className="h-4 w-4 text-indigo-600" />
                Canlı Otomasyon Pipeline (xyflow Engine)
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Ort. İşlem: 4.2 sn
                </span>
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                  Auto-Approve Aktif
                </span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4 items-stretch">
              <div className="rounded-xl border border-sky-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-600">
                    <Send className="h-3.5 w-3.5" /> 01. Telegram
                  </span>
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                </div>
                <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700 font-mono leading-relaxed">
                  &quot;Kruvaze siyah blazer ceket M beden, geliş 380 TL&quot;
                </p>
                <div className="mt-2.5 text-[11px] text-slate-500">4 fotoğraf albümü yakalandı</div>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    <Bot className="h-3.5 w-3.5" /> 02. AI Vision
                  </span>
                  <span className="rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                    %95 Güven
                  </span>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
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

              <div className="rounded-xl border border-violet-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-600">
                    <TrendingUp className="h-3.5 w-3.5" /> 03. Net Kâr
                  </span>
                  <span className="h-2 w-2 rounded-full bg-violet-500" />
                </div>
                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Geliş Maliyeti</span>
                    <span>₺380</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Komisyon + Kargo</span>
                    <span>+%15 + ₺45</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 font-bold text-emerald-600">
                    <span>Satış Fiyatı</span>
                    <span>₺690</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                    <Layers className="h-3.5 w-3.5" /> 04. Oto Yayın
                  </span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-2">
                    <span className="font-medium text-slate-700">Dolap</span>
                    <span className="text-emerald-600 font-semibold">Yayında ✓</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-2">
                    <span className="font-medium text-slate-700">Gardrops</span>
                    <span className="text-indigo-600 font-semibold">Yükleniyor…</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Before / After Comparison */}
      <section id="karsilastirma" className="border-t border-slate-200 bg-slate-50 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Günde Saatlerce İlan Girmeye Son
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Manuel süreçlerle kaybettiğiniz zamanı satışa ve müşteri yönetimine ayırın.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-rose-200 bg-white p-7 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Geleneksel Manuel Yöntem
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">~10 Dakika / Ürün</div>
              <ul className="mt-6 space-y-3 text-sm text-slate-600">
                {[
                  "Telegram'dan fotoğrafları telefona/PC'ye tek tek indirme",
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

            <div className="rounded-2xl border-2 border-indigo-500 bg-white p-7 shadow-lg shadow-indigo-100">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                VitrinFlow AI Otomasyonu
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">4 Saniye / Ürün</div>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {[
                  "Telegram'dan tek dokunuşla Seçim Kanalına ilet",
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

      {/* Bento Features */}
      <section className="border-t border-slate-200 bg-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Hesap Başına İzole TR Proxy",
                desc: "Her Dolap ve Gardrops hesabı ayrı TR residential IP ve şifreli tarayıcı profiliyle çalışır.",
              },
              {
                icon: BarChart3,
                title: "Komisyon Farkındalıklı Net Kâr",
                desc: "Dolap (%15) ve Gardrops (%12) komisyonları ile kargo payını otomatik ekleyip net kârınızı korur.",
              },
              {
                icon: Clock,
                title: "Auto-Approve & Kanban Yönetimi",
                desc: "Yüksek AI güven skorlu ürünleri otomatik yayınlayın veya Dashboard üzerinden toplu yönetin.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-7 hover:border-indigo-300 hover:bg-white hover:shadow-md transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="fiyatlandirma" className="border-t border-slate-200 bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Şeffaf SaaS Paketleri
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              İstediğiniz zaman yükseltin veya iptal edin.
            </p>
            <div className="mt-6 inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <button
                onClick={() => setBilling("monthly")}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  billing === "monthly" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Aylık
              </button>
              <button
                onClick={() => setBilling("yearly")}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  billing === "yearly" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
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
                      ? "border-2 border-indigo-600 shadow-xl shadow-indigo-100"
                      : "border-slate-200 shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        En Popüler
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{plan.desc}</p>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                      ₺{price.toLocaleString("tr-TR")}
                    </span>
                    <span className="text-xs text-slate-500">/ay</span>
                  </div>
                  <ul className="mt-7 flex-1 space-y-3 text-xs text-slate-700">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/login"
                    className={`mt-8 block rounded-xl py-2.5 text-center text-xs font-semibold transition ${
                      plan.highlighted
                        ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/20"
                        : "border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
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
      <section id="sss" className="border-t border-slate-200 bg-white py-24">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-center text-3xl font-bold text-slate-900">Sık Sorulan Sorular</h2>
          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => (
              <div
                key={item.q}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900"
                >
                  {item.q}
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-100 px-5 py-4 text-xs leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-slate-200 bg-slate-50 py-20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="rounded-3xl border border-indigo-200 bg-indigo-600 p-10 sm:p-14 text-white shadow-xl shadow-indigo-600/20">
            <Zap className="mx-auto h-8 w-8 text-indigo-200" />
            <h2 className="mt-4 text-3xl font-bold">Mağazanızı Bugün Otomatiğe Bağlayın</h2>
            <p className="mt-3 text-sm text-indigo-100 max-w-xl mx-auto">
              3 dakikada Telegram kanalınızı bağlayın, ilk AI ilanınızı saniyeler içinde yayınlayın.
            </p>
            <Link
              href="/dashboard"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 transition shadow-md"
            >
              Ücretsiz Denemeyi Başlat
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© {new Date().getFullYear()} VitrinFlow AI. Tüm hakları saklıdır.</span>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-slate-900">
              Dashboard
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              Giriş Yap
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
