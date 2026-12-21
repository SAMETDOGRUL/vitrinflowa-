"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("demo@vitrinflow.ai");
  const [password, setPassword] = useState("vitrin123");
  const [workspaceName, setWorkspaceName] = useState("Moda Vitrini Butik");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const endpoint = mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
    const body =
      mode === "login"
        ? { email, password }
        : { email, password, workspace_name: workspaceName, full_name: "Mağaza Yöneticisi" };

    const res = await apiFetch<{ access_token: string }>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    });

    if (typeof window !== "undefined") {
      localStorage.setItem("vitrinflow_token", res?.access_token || "demo-token");
      localStorage.setItem("vitrinflow_user_email", email.trim().toLowerCase());
    }
    setLoading(false);
    router.push("/dashboard");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FFFDFB] px-4">
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-orange-200/45 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl border border-orange-100 bg-white/95 p-8 shadow-2xl shadow-orange-200/40 backdrop-blur">
        <Link href="/" className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FE6019] to-rose-500 text-white shadow-md shadow-orange-500/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold text-zinc-900">
            VitrinFlow<span className="text-[#FE6019]">.ai</span>
          </span>
        </Link>

        <div className="mt-6 grid grid-cols-2 rounded-full bg-orange-50/80 p-1 border border-orange-100">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-full py-2 text-xs font-bold transition ${
              mode === "login"
                ? "bg-[#FE6019] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-full py-2 text-xs font-bold transition ${
              mode === "register"
                ? "bg-[#FE6019] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            14 Gün Ücretsiz Kayıt
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Mağaza / Çalışma Alanı Adı
              </label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-[#FE6019] focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">E-posta</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-[#FE6019] focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Şifre</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-[#FE6019] focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FE6019] to-[#FF8A4C] py-3 text-sm font-bold text-white hover:opacity-95 disabled:opacity-50 transition shadow-lg shadow-orange-500/25"
          >
            {loading
              ? "Bağlanıyor..."
              : mode === "login"
              ? "Panele Giriş Yap"
              : "14 Gün Ücretsiz Başla"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-zinc-500">
          Devam ederek{" "}
          <Link href="/legal/kvkk" className="font-semibold text-[#FE6019] hover:underline">
            KVKK Aydınlatma Metni
          </Link>{" "}
          ve{" "}
          <Link href="/legal/kullanim-kosullari" className="font-semibold text-[#FE6019] hover:underline">
            Kullanım Koşulları
          </Link>
          &apos;nı kabul etmiş olursunuz.
        </p>
      </div>
    </div>
  );
}
