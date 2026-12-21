"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && !window.localStorage.getItem("vitrinflow_cookie_consent")) {
      setVisible(true);
    }
  }, []);

  function saveConsent(level: "all" | "essential") {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("vitrinflow_cookie_consent", level);
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-2xl border border-orange-200 bg-white/95 p-4 shadow-2xl shadow-zinc-900/10 backdrop-blur-xl">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#FE6019]">
            <Cookie className="h-4 w-4" />
          </div>
          <p className="text-xs leading-relaxed text-zinc-600">
            Deneyiminizi iyileştirmek için zorunlu oturum çerezleri kullanıyoruz. Detaylar için{" "}
            <Link href="/legal/kvkk" className="font-semibold text-[#FE6019] hover:underline">
              KVKK Aydınlatma Metni
            </Link>
            &apos;ni inceleyebilirsiniz.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => saveConsent("essential")}
            className="rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Sadece Zorunlu
          </button>
          <button
            onClick={() => saveConsent("all")}
            className="rounded-full bg-[#FE6019] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-95"
          >
            Kabul Et
          </button>
        </div>
      </div>
    </div>
  );
}
