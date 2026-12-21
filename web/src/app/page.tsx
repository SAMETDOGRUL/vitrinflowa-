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
  GitBranch,
  TrendingUp,
  XCircle,
  Star,
  Loader2,
  Lock,
  Server,
  EyeOff,
  Mail,
  MessageCircle,
} from "lucide-react";

const PLANS = [
  {
    name: "Başlangıç",
    monthly: 499,
    yearly: 399,
    desc: "Yeni başlayan butikler ve bireysel satıcılar için.",
    features: [
      "14 Gün Ücretsiz Deneme Dahil",
      "150 Aylık AI İlan Kotası",
      "1 Çift Mağaza (Dolap + Gardrops)",
      "Kendi Telegram Hesabı Bağlantısı",
      "Standart Anti-Ban Jitter",
    ],
    cta: "14 Gün Ücretsiz Başla",
    highlighted: false,
  },
  {
    name: "Büyüme / Pro",
    monthly: 1290,
    yearly: 1030,
    desc: "Düzenli stok giren butikler için en popüler paket.",
    features: [
      "14 Gün Ücretsiz Deneme Dahil",
      "1.000 Aylık AI İlan Kotası",
      "3 Çift Mağaza (6 Hesap)",
      "Hesaba Özel TR Residential Proxy",
      "Dinamik Komisyon + Net Kâr Motoru",
      "Tiptap Editör & Kanban Toplu Onay",
    ],
    cta: "14 Gün Ücretsiz Başla",
    highlighted: true,
  },
  {
    name: "Ajans / Scale",
    monthly: 3490,
    yearly: 2790,
    desc: "Yüksek hacimli mağazalar ve çoklu hesap ajansları için.",
    features: [
      "14 Gün Ücretsiz Deneme Dahil",
      "5.000+ Aylık AI İlan Kotası",
      "15 Çift Mağaza (30 Hesap)",
      "Dedicated Bulut Worker Havuzu",
      "Otomatik Onay (Auto-Approve) + API",
    ],
    cta: "14 Gün Ücretsiz Başla",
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
    initials: "MK",
    avatarBg: "bg-orange-100 text-orange-700",
    name: "Merve Kaya",
    store: "@mervebutik_ist",
    badge: "Dolap + Gardrops • 420 İlan/Ay",
    quote:
      "Eskiden Merter gruplarından 40 ürün seçip Dolap'a girmek bütün akşamımı alıyordu. Şimdi 10 dakikada hem Dolap'a hem Gardrops'a yüklüyorum.",
  },
  {
    initials: "ET",
    avatarBg: "bg-indigo-100 text-indigo-700",
    name: "Emre Taşdemir",
    store: "@outlet_vitrini",
    badge: "6 Mağaza • Ajans Kullanıcısı",
    quote:
      "Komisyon ve kargo hesabını otomatik yapması bile tek başına parasını çıkarıyor. Artık hiçbir üründe zararına satış yapmıyoruz.",
  },
  {
    initials: "SA",
    avatarBg: "bg-emerald-100 text-emerald-700",
    name: "Selin Arslan",
    store: "@selincanta_tr",
    badge: "Dolap • 280 İlan/Ay",
    quote:
      "Toptancı gruplarındaki sohbet mesajlarını eleyip sadece gerçek ürün fotoğraflarını getirmesi harika bir zaman tasarrufu.",
  },
];

const FAQS = [
  {
    q: "Kendi Telegram hesabımı bağlamak güvenli mi? Şifrem kaydediliyor mu?",
    a: "Şifreniz hiçbir zaman veritabanına kaydedilmez. Telegram'ın resmi MTProto protokolü üzerinden sadece size özel şifreli oturum (session) oluşturulur; istediğiniz an tek tıkla Telegram Ayarlar → Cihazlar kısmından oturumu sonlandırabilirsiniz.",
  },
  {
    q: "Kullanıcı verileri ve Telegram grupları birbirine karışır mı?",
    a: "Kesinlikle hayır. Her kullanıcı kendi izole oturum dosyasına ve ayrı veri alanına (Multi-Tenant Isolation) sahiptir; hiçbir kullanıcı başka bir kullanıcının gruplarını, taslaklarını veya mağazalarını göremez.",
  },
  {
    q: "Bilgisayarımın açık kalması veya eklenti kurmam gerekiyor mu?",
    a: "Hayır. VitrinFlow AI %100 bulut tabanlı bir SaaS platformudur. Tüm AI işleme ve Dolap/Gardrops yükleme adımları bulut sunucularımızda 7/24 otomatik çalışır.",
  },
];

export default function LandingPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [activeFeature, setActiveFeature] = useState(0);

  const currentTab = FEATURE_TABS[activeFeature];

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      {/* Navbar */}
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
            <a href="#guvenlik" className="hover:text-zinc-900 transition">
              Güvenlik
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
              href="/dashboard"
              className="hidden sm:inline-flex rounded-full px-4 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 transition"
            >
              Canlı Önizleme
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition shadow-sm"
            >
              14 Gün Ücretsiz Başla
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-50/70 via-white to-white pt-20 pb-24">
        <div className="pointer-events-none absolute inset-0 bg-fine-grid opacity-60" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-1.5 text-xs font-semibold text-zinc-700 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Tam Bulut SaaS • Kredi Kartı Gerekmez • 14 Gün Ücretsiz Deneme
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-6xl leading-[1.08]">
              Telegram&apos;dan Seç, Yapay Zeka Hazırlasın,{" "}
              <span className="bg-gradient-to-r from-orange-600 via-rose-500 to-indigo-600 bg-clip-text text-transparent animate-gradient-x">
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
                href="/login"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-zinc-900 px-7 py-3.5 text-sm font-semibold text-white hover:bg-zinc-800 transition shadow-lg shadow-zinc-900/15"
              >
                14 Gün Ücretsiz Başla
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-7 py-3.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 transition shadow-xs"
              >
                Canlı Dashboard&apos;u İncele
              </Link>
            </div>
          </div>

          {/* 4-Node Visual Pipeline with Live Micro-Interaction */}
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
                  <div className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-zinc-800">Gardrops</span>
                      <span className="inline-flex items-center gap-1 text-orange-600 font-semibold">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Yükleniyor
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div className="h-full w-2/3 rounded-full bg-orange-500 animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Feature Tabs + Realistic Browser-Frame Product UI Mockup */}
      <section id="ozellikler" className="border-t border-zinc-200/80 bg-zinc-50/60 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Tek Panelden Uçtan Uca Mağaza Otomasyonu
            </h2>
            <p className="mt-3 text-sm text-zinc-600">
              Ödeme yapmadan önce kullanacağınız gerçek VitrinFlow AI panelini yakından inceleyin.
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

          <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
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
              <Link
                href="/dashboard"
                className="mt-7 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900 hover:text-orange-600 transition"
              >
                Gerçek Paneli Canlı Aç <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Realistic Product UI Browser Mockup */}
            <div className="lg:col-span-7 rounded-xl border border-zinc-200 bg-zinc-50 overflow-hidden shadow-lg shadow-zinc-200/60 animate-float-slow">
              <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-0.5 text-[10px] font-mono text-zinc-500">
                  app.vitrinflow.com/dashboard
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Canlı
                </span>
              </div>

              <div className="grid grid-cols-12 gap-3 p-4">
                <div className="col-span-4 space-y-2 rounded-lg border border-zinc-200 bg-white p-3">
                  <div className="text-[10px] font-bold uppercase text-zinc-400">Telegram Gruplarım</div>
                  {[
                    { name: "Merter Toptan VIP", active: true, count: "42 ürün" },
                    { name: "Laleli Butik Seri", active: false, count: "28 ürün" },
                    { name: "İstanbul Çanta", active: false, count: "19 ürün" },
                  ].map((g) => (
                    <div
                      key={g.name}
                      className={`rounded-md p-2 text-[11px] ${
                        g.active
                          ? "bg-orange-50 border border-orange-200 font-semibold text-zinc-900"
                          : "bg-zinc-50 text-zinc-600"
                      }`}
                    >
                      <div className="truncate">{g.name}</div>
                      <div className="text-[9px] text-zinc-400">{g.count}</div>
                    </div>
                  ))}
                </div>

                <div className="col-span-8 space-y-2.5">
                  {[
                    { title: "Kruvaze Astarlı Siyah Blazer", cost: "₺380", sell: "₺690", done: true },
                    { title: "Yüksek Bel Geniş Paça Jean", cost: "₺290", sell: "₺540", done: false },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white p-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-zinc-900">{item.title}</div>
                        <div className="mt-0.5 text-[10px] text-zinc-500">
                          Geliş: {item.cost} → Net Kâr Satış:{" "}
                          <strong className="text-emerald-600">{item.sell}</strong>
                        </div>
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                          item.done
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-zinc-900 text-white"
                        }`}
                      >
                        {item.done ? "Kuyrukta ✓" : "✨ AI Yayınla"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Privacy Trust Section */}
      <section id="guvenlik" className="border-t border-zinc-200/80 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
              Kurumsal Güvenlik &amp; KVKK Mimarisi
            </span>
            <h2 className="mt-4 text-2xl font-bold text-zinc-900 sm:text-3xl">
              Hesaplarınız ve Verileriniz Güvende
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              Telegram ve pazaryeri oturumlarınız sıfır paylaşım ve şifreli kasa prensibiyle korunur.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              {
                icon: Lock,
                title: "AES-256 Şifreli Kasa",
                desc: "Tüm Telegram ve mağaza oturumları kullanıcıya özel izole ve şifreli kasalarda saklanır.",
              },
              {
                icon: EyeOff,
                title: "Şifre Saklamama Garantisi",
                desc: "Dolap, Gardrops veya Telegram şifreleriniz asla veritabanına yazılmaz.",
              },
              {
                icon: ShieldCheck,
                title: "İzole TR Proxy & Jitter",
                desc: "Her mağaza ayrı Türkiye IP'si ve insan hızında rastgele bekleme aralığıyla çalışır.",
              },
              {
                icon: Server,
                title: "%100 Multi-Tenant İzolasyon",
                desc: "Hiçbir kullanıcı başka bir kullanıcının gruplarını, taslaklarını veya mağazalarını göremez.",
              },
            ].map((s) => (
              <div key={s.title} className="spotlight-card rounded-xl border border-zinc-200 bg-zinc-50/50 p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-zinc-200 text-zinc-900 shadow-xs">
                  <s.icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-zinc-900">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Before / After Comparison */}
      <section id="karsilastirma" className="border-t border-zinc-200/80 bg-zinc-50/60 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white p-7">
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

      {/* Testimonials with Avatars & Store Badges */}
      <section className="border-t border-zinc-200/80 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-bold text-zinc-900 sm:text-3xl">
            Satıcılar Ne Diyor?
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50/40 p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-orange-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
                      {t.badge}
                    </span>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-zinc-700">&quot;{t.quote}&quot;</p>
                </div>
                <div className="mt-5 flex items-center gap-3 border-t border-zinc-200/80 pt-4">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${t.avatarBg}`}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-900">{t.name}</div>
                    <div className="text-[11px] text-zinc-500">{t.store}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing — Consistent 14-Day Free Trial Across All Plans */}
      <section id="fiyatlandirma" className="border-t border-zinc-200/80 bg-zinc-50/60 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Şeffaf SaaS Paketleri
            </h2>
            <p className="mt-3 text-sm text-zinc-600">
              Tüm paketlerde <strong>14 gün ücretsiz deneme</strong> geçerlidir. İstediğiniz zaman
              iptal edebilirsiniz.
            </p>
            <div className="mt-6 inline-flex items-center rounded-full border border-zinc-200 bg-white p-1">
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
                  className={`spotlight-card flex flex-col rounded-2xl border p-7 bg-white ${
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

      {/* FAQ — All Open by Default for Maximum Transparency */}
      <section id="sss" className="border-t border-zinc-200/80 bg-white py-24">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-center text-3xl font-bold text-zinc-900">Sık Sorulan Sorular</h2>
          <div className="mt-10 space-y-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-5"
              >
                <div className="text-sm font-bold text-zinc-900">{item.q}</div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA — Consistent /login Target */}
      <section className="border-t border-zinc-200/80 bg-zinc-50/60 py-20">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <div className="rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 p-10 sm:p-14 text-white shadow-2xl">
            <h2 className="text-3xl font-bold">Mağazanızı Bugün Otomatiğe Bağlayın</h2>
            <p className="mt-3 text-sm text-zinc-300 max-w-xl mx-auto">
              14 gün ücretsiz deneyin. 3 dakikada Telegram hesabınızı bağlayın, ilk AI ilanınızı
              saniyeler içinde yayınlayın.
            </p>
            <Link
              href="/login"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 transition shadow-md"
            >
              14 Gün Ücretsiz Denemeyi Başlat
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Column Enterprise SaaS Footer with Legal & Support */}
      <footer className="border-t border-zinc-200 bg-white pt-16 pb-10 text-xs text-zinc-600">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm font-bold text-zinc-900">
                  VitrinFlow <span className="text-orange-600">AI</span>
                </span>
              </div>
              <p className="mt-3 leading-relaxed text-zinc-500">
                Telegram toptancı gruplarından Dolap &amp; Gardrops mağazalarına yapay zeka
                destekli otomatik ilan ve kâr yönetimi platformu.
              </p>
            </div>

            <div>
              <div className="font-bold text-zinc-900">Ürün</div>
              <ul className="mt-3 space-y-2 text-zinc-500">
                <li><a href="#ozellikler" className="hover:text-zinc-900">Özellikler</a></li>
                <li><a href="#guvenlik" className="hover:text-zinc-900">Güvenlik Mimarisi</a></li>
                <li><a href="#fiyatlandirma" className="hover:text-zinc-900">Fiyatlandırma</a></li>
                <li><Link href="/dashboard" className="hover:text-zinc-900">Canlı Önizleme</Link></li>
              </ul>
            </div>

            <div>
              <div className="font-bold text-zinc-900">Yasal &amp; KVKK</div>
              <ul className="mt-3 space-y-2 text-zinc-500">
                <li><a href="#guvenlik" className="hover:text-zinc-900">KVKK Aydınlatma Metni</a></li>
                <li><a href="#guvenlik" className="hover:text-zinc-900">Kullanım Koşulları</a></li>
                <li><a href="#guvenlik" className="hover:text-zinc-900">Mesafeli Satış Sözleşmesi</a></li>
                <li><a href="#guvenlik" className="hover:text-zinc-900">İptal &amp; İade Politikası</a></li>
              </ul>
            </div>

            <div>
              <div className="font-bold text-zinc-900">Destek &amp; İletişim</div>
              <ul className="mt-3 space-y-2.5 text-zinc-500">
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-zinc-400" />
                  destek@vitrinflow.com
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                  WhatsApp Destek (Hafta içi 09:00–19:00)
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-100 pt-6 text-[11px] text-zinc-400">
            <span>© {new Date().getFullYear()} VitrinFlow AI Teknoloji. Tüm hakları saklıdır.</span>
            <span>Türkiye&apos;de geliştirildi • SSL &amp; KVKK Uyumlu</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
