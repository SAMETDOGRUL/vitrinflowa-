"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Pause, Play, RotateCcw } from "lucide-react";

const PRODUCTS = [
  {
    id: 1,
    name: "Taba Omuz Çantası",
    price: "₺540",
    img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&q=80",
  },
  {
    id: 2,
    name: "Gül Kurusu Elbise",
    price: "₺690",
    img: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300&q=80",
  },
  {
    id: 3,
    name: "Bej Kaşe Kaban",
    price: "₺890",
    img: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=300&q=80",
  },
  {
    id: 4,
    name: "Beyaz Sneaker",
    price: "₺620",
    img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&q=80",
  },
];

export function ShowcaseAnimation() {
  const [publishedCount, setPublishedCount] = useState(1);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setPublishedCount((prev) => (prev >= 4 ? 1 : prev + 1));
    }, 1800);
    return () => clearInterval(timer);
  }, [playing]);

  const progressPct = Math.round((publishedCount / 4) * 100);
  const remaining = PRODUCTS.slice(publishedCount);

  return (
    <section className="border-t border-orange-100/80 bg-[#FAF7F2] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            21 saniyede VitrinFlow AI
          </h2>
          <p className="mt-2.5 text-sm text-zinc-600 max-w-xl mx-auto">
            Telegram&apos;dan ürün seçimi, yapay zeka ile başlık &amp; net kâr hesabı ve Dolap &amp;
            Gardrops&apos;a sırayla otomatik yükleme.
          </p>
        </div>

        {/* Animated Stage Card (Zhoes-inspired) */}
        <div className="mt-10 rounded-3xl border border-orange-100/90 bg-[#F5F1EA] p-6 sm:p-10 shadow-xl shadow-orange-200/30">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            {/* Left Bold Kinetic Typography */}
            <div className="lg:col-span-5">
              <div className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.12] tracking-tight text-[#111C33]">
                Dolap ve
                <br />
                Gardrops&apos;a
                <br />
                <span className="text-[#FE6019]">sırayla</span>
                <br />
                yüklensin.
              </div>
              <p className="mt-4 text-xs leading-relaxed text-zinc-600 max-w-xs">
                Her ilan insan hızında rastgele bekleme (jitter) ve izole TR proxy ile tek tek
                güvenle yayınlanır.
              </p>
            </div>

            {/* Right Animated Store Grids + Dark Progress Bar */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {(["Dolap", "Gardrops"] as const).map((platform) => (
                  <div
                    key={platform}
                    className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-extrabold text-[#111C33]">{platform}</span>
                      <span className="text-xs font-bold text-emerald-600">
                        {publishedCount} yayında
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {PRODUCTS.map((prod, idx) => {
                        const isPublished = idx < publishedCount;
                        return (
                          <div
                            key={`${platform}-${prod.id}`}
                            className="relative aspect-[4/5] rounded-xl bg-[#F3F0EA] overflow-hidden"
                          >
                            <AnimatePresence>
                              {isPublished && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.85 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.9 }}
                                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                                  className="relative h-full w-full"
                                >
                                  <img
                                    src={prod.img}
                                    alt={prod.name}
                                    className="h-full w-full object-cover"
                                  />
                                  <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow">
                                    <Check className="h-3 w-3 stroke-[3]" />
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Dark Navy Bottom Uploading Progress Bar */}
              <div className="flex items-center gap-4 rounded-2xl bg-[#111C33] px-4 py-3 text-white shadow-lg">
                <div className="flex items-center gap-1.5 shrink-0">
                  {(remaining.length > 0 ? remaining : PRODUCTS.slice(-2)).map((p) => (
                    <img
                      key={p.id}
                      src={p.img}
                      alt={p.name}
                      className="h-9 w-9 rounded-lg object-cover border border-white/15"
                    />
                  ))}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{publishedCount === 4 ? "Tamamlandı ✓" : "Yükleniyor..."}</span>
                    <span className="text-orange-400">%{progressPct}</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="h-full rounded-full bg-[#FE6019]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-5 py-2 text-xs font-bold text-white hover:bg-zinc-800 transition shadow-sm"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Duraklat" : "Oynat"}
          </button>
          <button
            onClick={() => {
              setPublishedCount(1);
              setPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-5 py-2 text-xs font-bold text-zinc-800 hover:bg-zinc-50 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Baştan İzle
          </button>
        </div>
      </div>
    </section>
  );
}
