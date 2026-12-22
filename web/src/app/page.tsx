"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShowcaseAnimation } from "@/components/ShowcaseAnimation";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
  Send,
  TrendingUp,
  Star,
  Loader2,
  Lock,
  Server,
  EyeOff,
  Mail,
  MessageCircle,
  Zap,
} from "lucide-react";

const PLANS = [
  {
    name: "Ücretsiz",
    monthly: 0,
    yearly: 0,
    desc: "Sistemi kredi kartı olmadan hemen test etmek isteyenler için.",
    features: [
      "20 Aylık AI İlan Kotası",
      "1 Dolap + 1 Gardrops Mağaza",
      "Özel Telegram Grubu Bağlantısı",
      "Presidio PII Telefon Temizliği",
      "Kredi Kartı Gerekmez",
    ],
    cta: "Ücretsiz Başla",
    highlighted: false,
  },
  {
    name: "Butik (En Popüler)",
    monthly: 299,
    yearly: 239,
    desc: "Dolap ve Gardrops'ta düzenli satış yapan butikler için tek paket.",
    features: [
      "1.000 Aylık AI İlan Kotası",
      "2 Dolap + 2 Gardrops (4 Hesap DAHİL)",
      "Otomatik Teklif Yanıtlama Kuralları",
      "Dinamik Komisyon + Net Kâr Motoru",
      "Kanban Toplu Onay & Tiptap Editör",
      "14 Gün Ücretsiz Deneme Dahil",
    ],
    cta: "14 Gün Ücretsiz Başla",
    highlighted: true,
  },
  {
    name: "Pro / Ajans",
    monthly: 799,
    yearly: 639,
    desc: "Yüksek hacimli satıcılar ve çoklu mağaza yöneten ajanslar için.",
    features: [
      "5.000+ Aylık AI İlan Kotası",
      "10 Mağaza (Dolap + Gardrops DAHİL)",
      "Hesaba Özel İzole TR Proxy",
      "AI Görsel Stüdyo & Stok Koruması",
      "Otomatik Onay (Auto-Approve) + Ekip",
    ],
    cta: "14 Gün Ücretsiz Başla",
    highlighted: false,
  },
];

const FEATURE_TABS = [
  {
    id: "telegram",
    label: "Özel Telegram Grupları",
    title: "Davetli Toptancı Gruplarınızı Tek Ekranda Görün",
    desc: "Kendi Telegram hesabınızı telefon + 5 haneli kodla bağlayın. Üye olduğunuz tüm özel toptancı grupları ve gerçek ürün fotoğrafları anında Dashboard'a düşsün.",
    bullets: [
      "Sadece gerçek ürün fotoğrafı olan paylaşımlar filtrelenir",
      "Telefon, WhatsApp ve IBAN bilgileri Presidio ile otomatik temizlenir",
      "Her kullanıcı için %100 izole Telegram oturumu",
    ],
  },
  {
    id: "ai",
    label: "AI Vision & Net Kâr",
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
    label: "Dolap & Gardrops Oto Yayın",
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
    avatarBg: "bg-orange-100 text-[#FE6019]",
    name: "Merve Kaya",
    store: "@mervebutik_ist",
    badge: "Dolap + Gardrops • 420 İlan/Ay",
    quote:
      "Eskiden Merter gruplarından 40 ürün seçip Dolap'a girmek bütün akşamımı alıyordu. Şimdi 10 dakikada hem Dolap'a hem Gardrops'a yüklüyorum.",
  },
  {
    initials: "ET",
    avatarBg: "bg-rose-100 text-rose-600",
    name: "Emre Taşdemir",
    store: "@outlet_vitrini",
    badge: "6 Mağaza • Ajans Kullanıcısı",
    quote:
      "Komisyon ve kargo hesabını otomatik yapması bile tek başına parasını çıkarıyor. Artık hiçbir üründe zararına satış yapmıyoruz.",
  },
  {
    initials: "SA",
    avatarBg: "bg-violet-100 text-violet-700",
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
    a: "Şifreniz hiçbir zaman veritabanına kaydedilmez. Telegram'ın resmi MTProto protokolü üzerinden sadece size özel şifreli oturum (session) oluşturulur; istediğiniz an Telegram Ayarlar → Cihazlar kısmından oturumu kapatabilirsiniz.",
  },
  {
    q: "Kullanıcı verileri ve Telegram grupları birbirine karışır mı?",
    a: "Kesinlikle hayır. Her kullanıcı kendi izole oturum dosyasına ve ayrı veri alanına (Multi-Tenant Isolation) sahiptir; hiçbir kullanıcı başka bir kullanıcının gruplarını veya mağazalarını göremez.",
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
    <div className="min-h-screen bg-[#FFFDFB] text-zinc-900 overflow-x-hidden">
      {/* Pinwheel Warm Navbar */}
      <header className="sticky top-0 z-50 border-b border-orange-100/80 bg-[#FFFDFB]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FE6019] to-rose-500 text-white shadow-md shadow-orange-500/25">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-zinc-900">
              VitrinFlow<span className="text-[#FE6019]">.ai</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-xs font-semibold text-zinc-600 md:flex">
            <a href="#ozellikler" className="hover:text-[#FE6019] transition">
              Özellikler
            </a>
            <a href="#guvenlik" className="hover:text-[#FE6019] transition">
              Güvenlik
            </a>
            <a href="#fiyatlandirma" className="hover:text-[#FE6019] transition">
              Fiyatlandırma
            </a>
            <a href="#sss" className="hover:text-[#FE6019] transition">
              SSS
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard?demo=1"
              className="hidden sm:inline-flex rounded-full px-4 py-2 text-xs font-semibold text-zinc-700 hover:text-[#FE6019] transition"
            >
              Canlı Önizleme
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FE6019] to-[#FF8A4C] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95 transition shadow-md shadow-orange-500/25"
            >
              14 Gün Ücretsiz Başla
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Pinwheel 2-Column Warm Pastel Mesh Hero */}
      <section className="relative pt-16 pb-24 lg:pt-24 lg:pb-28">
        {/* Soft Pastel Orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-orange-200/45 blur-3xl" />
        <div className="pointer-events-none absolute top-20 right-0 h-96 w-96 rounded-full bg-rose-200/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50/90 px-4 py-1.5 text-xs font-bold text-[#FE6019]">
                <Zap className="h-3.5 w-3.5" />
                5 Pazaryeri: Dolap • Gardrops • Zebramo • Modacruz • BebeCruz
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl lg:text-[54px] leading-[1.08]">
                Telegram&apos;dan Seç,{" "}
                <span className="bg-gradient-to-r from-[#FE6019] via-rose-500 to-violet-600 bg-clip-text text-transparent animate-gradient-x">
                  Yapay Zeka
                </span>{" "}
                Dolap &amp; Gardrops&apos;a Yüklesin.
              </h1>
              <p className="mt-6 text-base text-zinc-600 leading-relaxed max-w-xl">
                Özel toptancı Telegram gruplarındaki gerçek ürün fotoğraflarını tek tıkla seçin.
                VitrinFlow AI başlık, SEO açıklama ve komisyonlu net kâr fiyatını saniyeler içinde
                hazırlayıp tüm mağazalarınıza otomatik yayınlasın.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FE6019] to-[#FF8A4C] px-7 py-3.5 text-sm font-bold text-white hover:opacity-95 transition shadow-xl shadow-orange-500/25"
                >
                  14 Gün Ücretsiz Başla
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard?demo=1"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-orange-200 bg-white px-7 py-3.5 text-sm font-bold text-zinc-800 hover:bg-orange-50/60 transition shadow-xs"
                >
                  Canlı Paneli İncele
                </Link>
              </div>

              <div className="mt-8 flex items-center gap-4 text-xs text-zinc-500">
                <div className="flex -space-x-2">
                  {["MK", "ET", "SA", "BD"].map((i) => (
                    <span
                      key={i}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-orange-100 to-rose-100 text-[10px] font-bold text-[#FE6019]"
                    >
                      {i}
                    </span>
                  ))}
                </div>
                <span>
                  <strong className="text-zinc-900">30+ aktif butik</strong> her gün otomatik ilan
                  yayınlıyor
                </span>
              </div>
            </motion.div>

            {/* Right Floating Staggered SaaS Showcase Cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-6 space-y-4"
            >
              <div className="rounded-3xl border border-orange-100 bg-white/95 p-6 shadow-2xl shadow-orange-200/40 backdrop-blur">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-800">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    Canlı Otomasyon Akışı (4.2 sn)
                  </div>
                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#FE6019]">
                    Presidio PII Temiz ✓
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {/* Step 1 */}
                  <div className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50/50 p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white">
                      <Send className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-sky-700">01. Özel Telegram Grubu</div>
                      <div className="mt-0.5 text-xs text-zinc-700 truncate">
                        &quot;Kruvaze siyah blazer ceket M beden, geliş 380 TL&quot;
                      </div>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex items-start gap-3 rounded-2xl border border-orange-100 bg-orange-50/60 p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FE6019] text-white">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#FE6019]">02. AI Vision + Net Kâr</span>
                        <span className="text-xs font-extrabold text-emerald-600">₺690</span>
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-700">
                        SEO Başlık + %15 Komisyon + Kargo dahil otomatik hesaplandı
                      </div>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                      <div className="flex items-center justify-between text-xs font-bold text-zinc-800">
                        <span>Dolap</span>
                        <span className="text-emerald-600">Yayında ✓</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-emerald-500" />
                    </div>
                    <div className="rounded-2xl border border-orange-200 bg-white p-3.5">
                      <div className="flex items-center justify-between text-xs font-bold text-zinc-800">
                        <span>Gardrops</span>
                        <span className="inline-flex items-center gap-1 text-[#FE6019]">
                          <Loader2 className="h-3 w-3 animate-spin" /> Yükleniyor
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-orange-100">
                        <div className="h-full w-2/3 rounded-full bg-[#FE6019] animate-pulse" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 21 Saniyede VitrinFlow AI Live Animated Showcase */}
      <ShowcaseAnimation />

      {/* Interactive Feature Tabs + Browser-Frame Product UI Mockup */}
      <section id="ozellikler" className="border-t border-orange-100/80 bg-gradient-to-b from-orange-50/40 to-[#FFFDFB] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-orange-100/80 px-3.5 py-1 text-xs font-bold text-[#FE6019]">
              Gerçek Panel Önizlemesi
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
              Tek Panelden Uçtan Uca Mağaza Otomasyonu
            </h2>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-2.5">
            {FEATURE_TABS.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setActiveFeature(i)}
                className={`relative rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  activeFeature === i
                    ? "bg-[#FE6019] text-white shadow-md shadow-orange-500/25"
                    : "border border-orange-200/80 bg-white text-zinc-600 hover:text-[#FE6019]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <motion.div
            key={currentTab.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-8 rounded-3xl border border-orange-100 bg-white p-7 sm:p-9 shadow-xl shadow-orange-100/50 grid gap-8 lg:grid-cols-12 items-center"
          >
            <div className="lg:col-span-5">
              <h3 className="text-2xl font-extrabold text-zinc-900">{currentTab.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">{currentTab.desc}</p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-700">
                {currentTab.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#FE6019] shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link
                href="/dashboard?demo=1"
                className="mt-7 inline-flex items-center gap-1.5 text-xs font-bold text-[#FE6019] hover:underline"
              >
                Gerçek Paneli Canlı Aç <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-zinc-200 bg-zinc-50 overflow-hidden shadow-lg">
              <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-0.5 text-[10px] font-mono text-zinc-500">
                  app.vitrinflow.com/dashboard
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Canlı
                </span>
              </div>

              <div className="grid grid-cols-12 gap-3 p-4">
                <div className="col-span-4 space-y-2 rounded-xl border border-zinc-200 bg-white p-3">
                  <div className="text-[10px] font-bold uppercase text-zinc-400">Telegram Gruplarım</div>
                  {[
                    { name: "Merter Toptan VIP", active: true, count: "42 ürün" },
                    { name: "Laleli Butik Seri", active: false, count: "28 ürün" },
                    { name: "İstanbul Çanta", active: false, count: "19 ürün" },
                  ].map((g) => (
                    <div
                      key={g.name}
                      className={`rounded-lg p-2 text-[11px] ${
                        g.active
                          ? "bg-orange-50 border border-orange-200 font-bold text-zinc-900"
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
                      className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-zinc-900">{item.title}</div>
                        <div className="mt-0.5 text-[10px] text-zinc-500">
                          Geliş: {item.cost} → Net Kâr:{" "}
                          <strong className="text-emerald-600">{item.sell}</strong>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          item.done
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-[#FE6019] text-white"
                        }`}
                      >
                        {item.done ? "Kuyrukta ✓" : "✨ AI Yayınla"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Security & Privacy Pastel Cards */}
      <section id="guvenlik" className="border-t border-orange-100/80 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-bold text-emerald-700">
              Güvenlik &amp; KVKK Mimarisi
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-zinc-900">
              Hesaplarınız ve Verileriniz Güvende
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              { icon: Lock, bg: "bg-orange-50 text-[#FE6019]", title: "AES-256 Şifreli Kasa", desc: "Tüm Telegram ve mağaza oturumları kullanıcıya özel şifreli kasalarda saklanır." },
              { icon: EyeOff, bg: "bg-rose-50 text-rose-600", title: "Şifre Saklamama", desc: "Dolap, Gardrops veya Telegram şifreleriniz asla veritabanına yazılmaz." },
              { icon: ShieldCheck, bg: "bg-emerald-50 text-emerald-600", title: "İzole TR Proxy", desc: "Her mağaza ayrı Türkiye IP'si ve insan hızında rastgele bekleme aralığıyla çalışır." },
              { icon: Server, bg: "bg-violet-50 text-violet-600", title: "%100 İzolasyon", desc: "Hiçbir kullanıcı başka bir kullanıcının gruplarını veya mağazalarını göremez." },
            ].map((s) => (
              <div key={s.title} className="spotlight-card rounded-2xl border border-orange-100 bg-[#FFFDFB] p-6">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.bg}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-zinc-900">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-orange-100/80 bg-gradient-to-b from-rose-50/35 to-[#FFFDFB] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-extrabold text-zinc-900">Satıcılar Ne Diyor?</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="spotlight-card flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-[#FE6019]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#FE6019]">
                      {t.badge}
                    </span>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-zinc-700">&quot;{t.quote}&quot;</p>
                </div>
                <div className="mt-5 flex items-center gap-3 border-t border-zinc-100 pt-4">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${t.avatarBg}`}>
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

      {/* Pricing */}
      <section id="fiyatlandirma" className="border-t border-orange-100/80 bg-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
              Şeffaf SaaS Paketleri
            </h2>
            <p className="mt-3 text-sm text-zinc-600">
              Tüm paketlerde <strong>14 gün ücretsiz deneme</strong> geçerlidir.
            </p>
            <div className="mt-6 inline-flex items-center rounded-full border border-orange-200 bg-orange-50/60 p-1">
              <button
                onClick={() => setBilling("monthly")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  billing === "monthly" ? "bg-[#FE6019] text-white" : "text-zinc-600"
                }`}
              >
                Aylık
              </button>
              <button
                onClick={() => setBilling("yearly")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  billing === "yearly" ? "bg-[#FE6019] text-white" : "text-zinc-600"
                }`}
              >
                Yıllık <span className="ml-1 text-emerald-600 font-extrabold">-%20</span>
              </button>
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const price = billing === "monthly" ? plan.monthly : plan.yearly;
              return (
                <div
                  key={plan.name}
                  className={`spotlight-card flex flex-col rounded-3xl border p-8 bg-white ${
                    plan.highlighted
                      ? "border-2 border-[#FE6019] shadow-2xl shadow-orange-200/50"
                      : "border-orange-100 shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-extrabold text-zinc-900">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="rounded-full bg-orange-100 px-3 py-0.5 text-[11px] font-bold text-[#FE6019]">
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
                        <CheckCircle2 className="h-4 w-4 text-[#FE6019] shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/login"
                    className={`mt-8 block rounded-full py-3 text-center text-xs font-bold transition ${
                      plan.highlighted
                        ? "bg-gradient-to-r from-[#FE6019] to-[#FF8A4C] text-white shadow-lg shadow-orange-500/25 hover:opacity-95"
                        : "border border-orange-200 bg-orange-50/50 text-zinc-800 hover:bg-orange-100/60"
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
      <section id="sss" className="border-t border-orange-100/80 bg-[#FFFDFB] py-20">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-center text-3xl font-extrabold text-zinc-900">Sık Sorulan Sorular</h2>
          <div className="mt-10 space-y-4">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
                <div className="text-sm font-bold text-zinc-900">{item.q}</div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pinwheel Signature Warm Coral-to-Rose Gradient Banner CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <div className="rounded-3xl bg-gradient-to-r from-[#FE6019] via-rose-500 to-pink-500 p-10 sm:p-14 text-white shadow-2xl shadow-orange-500/25">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Mağazanızı Bugün Otomatiğe Bağlayın
            </h2>
            <p className="mt-3 text-sm text-orange-50 max-w-xl mx-auto">
              14 gün ücretsiz deneyin. 3 dakikada Telegram hesabınızı bağlayın, ilk AI ilanınızı
              saniyeler içinde yayınlayın.
            </p>
            <Link
              href="/login"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-[#FE6019] hover:bg-orange-50 transition shadow-lg"
            >
              14 Gün Ücretsiz Denemeyi Başlat
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Column Enterprise SaaS Footer */}
      <footer className="border-t border-orange-100 bg-white pt-16 pb-10 text-xs text-zinc-600">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#FE6019] to-rose-500 text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm font-extrabold text-zinc-900">
                  VitrinFlow<span className="text-[#FE6019]">.ai</span>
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
                <li><a href="#ozellikler" className="hover:text-[#FE6019]">Özellikler</a></li>
                <li><a href="#guvenlik" className="hover:text-[#FE6019]">Güvenlik Mimarisi</a></li>
                <li><a href="#fiyatlandirma" className="hover:text-[#FE6019]">Fiyatlandırma</a></li>
                <li><Link href="/dashboard" className="hover:text-[#FE6019]">Canlı Önizleme</Link></li>
              </ul>
            </div>

            <div>
              <div className="font-bold text-zinc-900">Yasal &amp; KVKK</div>
              <ul className="mt-3 space-y-2 text-zinc-500">
                <li><Link href="/legal/kvkk" className="hover:text-[#FE6019]">KVKK Aydınlatma Metni</Link></li>
                <li><Link href="/legal/kullanim-kosullari" className="hover:text-[#FE6019]">Kullanım Koşulları</Link></li>
                <li><Link href="/legal/mesafeli-satis" className="hover:text-[#FE6019]">Mesafeli Satış Sözleşmesi</Link></li>
                <li><Link href="/legal/iptal-iade" className="hover:text-[#FE6019]">İptal &amp; İade Politikası</Link></li>
              </ul>
            </div>

            <div>
              <div className="font-bold text-zinc-900">Destek &amp; İletişim</div>
              <ul className="mt-3 space-y-2.5 text-zinc-500">
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#FE6019]" />
                  destek@vitrinflow.com
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                  WhatsApp Destek (Hafta içi 09:00–19:00)
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-orange-100 pt-6 text-[11px] text-zinc-400">
            <span>
              © {new Date().getFullYear()} VitrinFlow AI Teknoloji. VitrinFlow AI, Dolap ve
              Gardrops&apos;un resmî bir ürünü veya iştiraki değildir.
            </span>
            <span>Türkiye&apos;de geliştirildi • SSL &amp; KVKK Uyumlu</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
