"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Subtitles, Maximize2 } from "lucide-react";

export interface LessonScene {
  badge: string;
  title: string;
  caption: string;
  visual: "welcome" | "add_product" | "telegram" | "bulk" | "boost" | "automation";
  stepIndex: number;
}

const LESSON_SCENES: Record<string, LessonScene[]> = {
  l1: [
    {
      badge: "SAHNE 1 / 3 · KURULUM",
      title: "5 Pazaryerini Tek Panelde Topla",
      caption: "Dolap, Gardrops, Zebramo, Modacruz ve BebeCruz hesaplarınızı Hesaplarım sekmesinden saniyeler içinde bağlayın.",
      visual: "welcome",
      stepIndex: 0,
    },
    {
      badge: "SAHNE 2 / 3 · TELEGRAM",
      title: "Özel Toptancı Gruplarını Senkronize Et",
      caption: "Telegram sekmesinden telefon + 5 haneli kod ile giriş yapın; üye olduğunuz davetli toptancı grupları otomatik gelsin.",
      visual: "telegram",
      stepIndex: 1,
    },
    {
      badge: "SAHNE 3 / 3 · İLK YAYIN",
      title: "Tek Tıkla AI ile Yayınla",
      caption: "Seçtiğiniz ürünün başlığı, açıklaması ve komisyonlu net kâr fiyatı AI tarafından hazırlanıp anında yayınlanır.",
      visual: "add_product",
      stepIndex: 2,
    },
  ],
  l2: [
    {
      badge: "SAHNE 1 / 3 · FOTOĞRAF",
      title: "Ürün Fotoğrafını Seç veya Telegram'dan Çek",
      caption: "Depo'dan + Ürün Ekle'ye basın veya Telegram grubundaki fotoğrafı seçin; AI marka, kategori ve rengi otomatik algılar.",
      visual: "add_product",
      stepIndex: 0,
    },
    {
      badge: "SAHNE 2 / 3 · PII & FİYAT",
      title: "Telefon Temizliği + Net Kâr Hesabı",
      caption: "Presidio filtresi toptancı telefon/WhatsApp linklerini siler; net kâr motoru komisyon + kargo dahil satış fiyatını çıkarır.",
      visual: "bulk",
      stepIndex: 1,
    },
    {
      badge: "SAHNE 3 / 3 · YAYIN",
      title: "Kaydet ve 5 Pazaryerine Gönder",
      caption: "Tüm alanlar tamamlandığında tek tıkla Dolap ve Gardrops kuyruğuna gönderin; saniyeler içinde yayında!",
      visual: "welcome",
      stepIndex: 2,
    },
  ],
  l3: [
    {
      badge: "SAHNE 1 / 3 · MTPROTO GİRİŞ",
      title: "Kendi Telegram Hesabını Güvenle Bağla",
      caption: "Telefon numaranızı girin ve Telegram uygulamanıza gelen 5 haneli kodu onaylayın. Oturumunuz sadece size özel izole saklanır.",
      visual: "telegram",
      stepIndex: 0,
    },
    {
      badge: "SAHNE 2 / 3 · GERÇEK FOTOĞRAFLAR",
      title: "Sadece Gerçek Ürün Fotoğrafları Listelenir",
      caption: "Sohbet mesajları filtrelenir; yalnızca ürün fotoğrafı içeren toptancı paylaşımları temiz kartlar halinde ekrana gelir.",
      visual: "add_product",
      stepIndex: 1,
    },
    {
      badge: "SAHNE 3 / 3 · OTO YAYIN",
      title: "✨ AI Düzenle & Oto Yayınla",
      caption: "Beğendiğiniz üründe tek tuşa basın; SEO başlık, açıklama ve kâr marjlı fiyatla ilanınız kuyruğa girsin.",
      visual: "bulk",
      stepIndex: 2,
    },
  ],
  l4: [
    {
      badge: "SAHNE 1 / 3 · ÇOKLU SEÇİM",
      title: "Depodan Onlarca Ürünü Tek Seferde Seç",
      caption: "Depo listesinde kutucukları işaretleyin veya Sayfayı Seç diyerek tüm hazır ürünleri topluca alın.",
      visual: "bulk",
      stepIndex: 0,
    },
    {
      badge: "SAHNE 2 / 3 · AI TOPLU",
      title: "AI Toplu ile Eksikleri Anında Tamamla",
      caption: "Eksik marka, beden ve açıklamalar Gemini AI ile tek seferde doldurulur; net kâr fiyatları güncellenir.",
      visual: "add_product",
      stepIndex: 1,
    },
    {
      badge: "SAHNE 3 / 3 · AKILLI KUYRUK",
      title: "Anti-Ban Jitter ile Güvenli Toplu Yükleme",
      caption: "Ürünler doğal aralıklarla 5 pazaryerine sırayla yüklenir; bir kanalda satılan ürün diğerlerinde otomatik kapanır.",
      visual: "automation",
      stepIndex: 2,
    },
  ],
  l5: [
    {
      badge: "SAHNE 1 / 3 · SATMAYANLARI BUL",
      title: "Mağazam'da 'Satmıyor' Etiketli İlanları Filtrele",
      caption: "Mağazam ekranında görüntülenmesi düşen ve favori bekleyen ürünleri tek tıkla listeleyin.",
      visual: "boost",
      stepIndex: 0,
    },
    {
      badge: "SAHNE 2 / 3 · ZAMANLAMA",
      title: "20:00 – 22:30 Yoğun Saatlerinde Öne Çıkar",
      caption: "Alıcı trafiğinin zirve yaptığı akşam saatlerinde Öne Çıkar (Boost) uygulayarak dönüşümü %35 artırın.",
      visual: "automation",
      stepIndex: 1,
    },
    {
      badge: "SAHNE 3 / 3 · FAVORİ TAKİBİ",
      title: "Analiz Ekranından Favori Barlarını İzle",
      caption: "En Çok Favorilenenler pembe barlarından hangi ürünlerin talep gördüğünü görüp fiyat stratejinizi güncelleyin.",
      visual: "welcome",
      stepIndex: 2,
    },
  ],
  l6: [
    {
      badge: "SAHNE 1 / 3 · YÜKLEME TAKVİMİ",
      title: "Otomasyon Takviminden Gün ve Saat Seç",
      caption: "Otomasyon Merkezi'nde takvimden gün seçip + Yeni Plan deyin; ilanlarınız siz uyurken bile zamanında yüklensin.",
      visual: "automation",
      stepIndex: 0,
    },
    {
      badge: "SAHNE 2 / 3 · TEKLİF KURALLARI",
      title: "Minimum Net Kâr Eşiğini Belirle",
      caption: "Teklifler ekranında otomatik kabul ve karşı teklif yüzdelerini belirleyin; düşük teklifler kârınızı eritmesin.",
      visual: "boost",
      stepIndex: 1,
    },
    {
      badge: "SAHNE 3 / 3 · İŞLEM GÜNLÜĞÜ",
      title: "Her İşlemi İzle, İstersen Tek Tıkla Geri Al",
      caption: "İşlem Günlüğü tüm otomatik ve manuel adımları kaydeder; toplu fiyat veya açıklama değişikliklerini Geri Al ile döndürün.",
      visual: "bulk",
      stepIndex: 2,
    },
  ],
};

const SCENE_DURATION_SEC = 7;

export default function EducationVideoPlayer({
  lessonId,
  lessonTitle,
}: {
  lessonId: string;
  lessonTitle: string;
}) {
  const scenes = LESSON_SCENES[lessonId] || LESSON_SCENES.l2;
  const totalSec = scenes.length * SCENE_DURATION_SEC;

  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);

  useEffect(() => {
    setElapsed(0);
    setPlaying(true);
  }, [lessonId]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setElapsed((prev) => (prev + 0.25 >= totalSec ? 0 : prev + 0.25));
    }, 250);
    return () => clearInterval(timer);
  }, [playing, totalSec]);

  const activeIdx = Math.min(scenes.length - 1, Math.floor(elapsed / SCENE_DURATION_SEC));
  const scene = scenes[activeIdx];
  const progressPct = Math.min(100, (elapsed / totalSec) * 100);

  const fmt = (s: number) => {
    const whole = Math.floor(s);
    const m = Math.floor(whole / 60);
    const sec = whole % 60;
    return `${m}:${sec < 10 ? "0" : ""}${sec}`;
  };

  return (
    <div className="relative overflow-hidden bg-[#071129] text-white select-none">
      {/* Top Video Header Bar */}
      <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-[#FE6019] to-amber-400 text-[10px] font-black text-white">
            V
          </span>
          <span className="truncate font-bold text-white">{lessonTitle}</span>
        </div>
        <span className="shrink-0 rounded-full bg-[#B7F34D]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#B7F34D]">
          {scene.badge}
        </span>
      </div>

      {/* Animated Interactive Stage */}
      <div className="relative flex min-h-[250px] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1F52] via-[#102A6E] to-[#071129] p-6">
        {/* Subtle glowing orbs */}
        <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-indigo-500/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-[#FE6019]/15 blur-2xl" />

        {/* Live Animated Mini-UI Card per Scene */}
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md shadow-xl transition-all duration-500">
          {scene.visual === "telegram" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-sky-300">
                <span>📡 Telegram MTProto Bağlı</span>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-300">Canlı</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-white/10 p-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/30 text-lg">🧥</div>
                <div className="min-w-0 flex-1 text-left">
                  <p className="truncate text-xs font-bold text-white">Merter Toptan · Blazer Ceket</p>
                  <p className="text-[10px] text-blue-200">Geliş: ₺320 · PII Telefon Temizlendi ✓</p>
                </div>
                <span className="rounded-lg bg-[#FE6019] px-2.5 py-1 text-[10px] font-bold text-white animate-pulse">
                  AI Yayınla
                </span>
              </div>
            </div>
          )}

          {scene.visual === "add_product" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-amber-300">
                <span>✨ Gemini AI Ürün Optimizasyonu</span>
                <span className="text-emerald-300">%98 SEO</span>
              </div>
              <div className="rounded-xl bg-white/10 p-3 text-left space-y-1.5">
                <p className="text-xs font-bold text-white">Kruvaze Astarlı Siyah Blazer Ceket (M)</p>
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  <span className="rounded bg-emerald-500/25 px-2 py-0.5 text-emerald-200">Satış: ₺690</span>
                  <span className="rounded bg-indigo-500/30 px-2 py-0.5 text-indigo-200">Net Kâr: ₺215</span>
                  <span className="rounded bg-white/15 px-2 py-0.5 text-white">Dolap + Gardrops</span>
                </div>
              </div>
            </div>
          )}

          {scene.visual === "bulk" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300">
                <span>🚀 Toplu Yükleme Kuyruğu</span>
                <span>3 / 3 Hazır</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B7F34D] to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.min(100, ((elapsed % SCENE_DURATION_SEC) / SCENE_DURATION_SEC) * 100 + 25)}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] text-center">
                <span className="rounded-lg bg-white/10 py-1.5 font-semibold">Dolap ✓</span>
                <span className="rounded-lg bg-white/10 py-1.5 font-semibold">Gardrops ✓</span>
                <span className="rounded-lg bg-white/10 py-1.5 font-semibold">Zebramo ✓</span>
              </div>
            </div>
          )}

          {scene.visual === "boost" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-pink-300">
                <span>🔥 Öne Çıkarma &amp; Favori Artışı</span>
                <span>20:30 Pik Saat</span>
              </div>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[10px] mb-1">
                    <span>Sneaker İlanı</span>
                    <span className="text-pink-300 font-bold">♥ 88 (+%42)</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/15">
                    <div className="h-full w-[88%] rounded-full bg-pink-500" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] mb-1">
                    <span>Oversize Blazer</span>
                    <span className="text-pink-300 font-bold">♥ 51 (+%28)</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/15">
                    <div className="h-full w-[62%] rounded-full bg-rose-400" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {scene.visual === "automation" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#B7F34D]">
                <span>⚙️ Otomasyon Merkezi Aktif</span>
                <span>7/24 Bulut</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-left text-[10px]">
                <div className="rounded-xl bg-white/10 p-2.5">
                  <p className="font-bold text-white">📅 Yükleme Takvimi</p>
                  <p className="text-blue-200 mt-0.5">Her gün 20:00 otomatik</p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <p className="font-bold text-white">🏷️ Oto Teklif</p>
                  <p className="text-emerald-300 mt-0.5">Net kâr korumalı ✓</p>
                </div>
              </div>
            </div>
          )}

          {scene.visual === "welcome" && (
            <div className="space-y-2.5 text-center">
              <p className="text-xs font-extrabold text-[#B7F34D]">Tek Depo · 5 Pazaryeri</p>
              <div className="flex flex-wrap justify-center gap-1.5 text-[10px] font-bold">
                <span className="rounded-full bg-emerald-500/25 px-2.5 py-1 text-emerald-200">● Dolap</span>
                <span className="rounded-full bg-pink-500/25 px-2.5 py-1 text-pink-200">● Gardrops</span>
                <span className="rounded-full bg-amber-500/25 px-2.5 py-1 text-amber-200">● Zebramo</span>
                <span className="rounded-full bg-violet-500/25 px-2.5 py-1 text-violet-200">● Modacruz</span>
                <span className="rounded-full bg-sky-500/25 px-2.5 py-1 text-sky-200">● BebeCruz</span>
              </div>
            </div>
          )}
        </div>

        <h4 className="relative z-10 mt-4 text-center text-sm font-extrabold text-white">
          {scene.title}
        </h4>

        {/* Turkish Captions Overlay */}
        {showCaptions && (
          <div className="relative z-10 mt-3 max-w-lg rounded-lg bg-black/70 px-3.5 py-1.5 text-center text-[11px] leading-relaxed text-white">
            {scene.caption}
          </div>
        )}
      </div>

      {/* Interactive Player Controls & Scrubber */}
      <div className="bg-black/85 px-4 py-2.5">
        {/* Progress bar */}
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            setElapsed(ratio * totalSec);
          }}
          className="mb-2.5 h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/20"
        >
          <div
            className="h-full rounded-full bg-[#FE6019] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              title={playing ? "Duraklat" : "Oynat"}
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => {
                setElapsed(0);
                setPlaying(true);
              }}
              className="text-slate-300 hover:text-white"
              title="Baştan Oynat"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-[11px] text-slate-300">
              {fmt(elapsed)} / {fmt(totalSec)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Scene jump dots */}
            <div className="hidden sm:flex items-center gap-1 mr-2">
              {scenes.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setElapsed(idx * SCENE_DURATION_SEC)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIdx ? "w-5 bg-[#B7F34D]" : "w-1.5 bg-white/30 hover:bg-white/60"
                  }`}
                  title={s.title}
                />
              ))}
            </div>

            <button
              onClick={() => setShowCaptions((c) => !c)}
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold transition ${
                showCaptions ? "bg-white text-slate-900" : "bg-white/10 text-slate-300"
              }`}
              title="Altyazı Aç/Kapat"
            >
              CC
            </button>
            <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
